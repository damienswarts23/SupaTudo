begin;
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (length(display_name) <= 80),
  reduce_motion boolean not null default false,
  remember_drafts boolean not null default true
);
create table public.task_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now(),
  unique(user_id, name), unique(id, user_id)
);
alter table public."TodoList"
  add column list_id uuid,
  add column completed_at timestamptz,
  add constraint task_name_valid check (length(btrim(name)) between 1 and 200) not valid,
  add constraint task_list_owner foreign key (list_id,user_id) references public.task_lists(id,user_id);
-- Account erasure affects only records owned by the deleted UUID. Null-owner legacy rows survive.
alter table public."TodoList" drop constraint "TodoList_user_id_fkey";
alter table public."TodoList" add constraint "TodoList_user_id_fkey" foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.day_focus drop constraint day_focus_user_id_fkey;
alter table public.day_focus add constraint day_focus_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
create table public.reflections (
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  content text not null check (length(content) <= 10000),
  updated_at timestamptz not null default now(),
  primary key(user_id,date)
);
create table public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id bigint,
  status text not null default 'running' check (status in ('running','paused','completed','cancelled')),
  duration_seconds integer not null default 1500 check (duration_seconds = 1500),
  remaining_seconds integer not null default 1500 check (remaining_seconds between 0 and 1500),
  started_at timestamptz not null default now(),
  ends_at timestamptz default (now()+interval '25 minutes'),
  completed_at timestamptz,
  constraint focus_status_consistency check (
    (status = 'running' and ends_at is not null and completed_at is null) or
    (status = 'paused' and ends_at is null and completed_at is null) or
    (status = 'completed' and remaining_seconds = 0 and completed_at is not null) or
    (status = 'cancelled' and completed_at is null)
  )
);
alter table public."TodoList" add constraint task_id_owner_unique unique(id,user_id);
alter table public.focus_sessions add constraint focus_task_owner foreign key(task_id,user_id) references public."TodoList"(id,user_id);
create unique index one_active_focus on public.focus_sessions(user_id) where status in ('running','paused');
create index task_list_lookup on public."TodoList"(user_id,list_id) where deleted_at is null;

alter table public.profiles enable row level security;
alter table public.task_lists enable row level security;
alter table public.reflections enable row level security;
alter table public.focus_sessions enable row level security;
create policy profile_owner on public.profiles for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy lists_owner on public.task_lists for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy reflections_owner on public.reflections for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy sessions_owner on public.focus_sessions for select to authenticated using (auth.uid() = user_id);
revoke all on public.profiles, public.task_lists, public.reflections, public.focus_sessions from anon, authenticated;
grant select,insert,update on public.profiles to authenticated;
grant select,insert,update,delete on public.task_lists,public.reflections to authenticated;
grant select on public.focus_sessions to authenticated;

create function public.task_completion_stamp() returns trigger language plpgsql set search_path='' as $$
begin
  if new."isCompleted" is true and (tg_op = 'INSERT' or old."isCompleted" is not true) then new.completed_at=now();
  elsif new."isCompleted" is not true then new.completed_at=null; end if;
  return new;
end; $$;
create trigger task_completion before insert or update on public."TodoList" for each row execute function public.task_completion_stamp();

create function public.bootstrap_workspace() returns void language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 -- Defaults are created only for a genuinely new workspace, never recreated after deletion.
 insert into public.profiles(user_id) values(auth.uid()) on conflict do nothing;
 if found then
   insert into public.task_lists(user_id,name) values (auth.uid(),'Personal'),(auth.uid(),'Work'),(auth.uid(),'Other');
 end if;
end; $$;
create function public.remove_list(list_uuid uuid) returns void language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 update public."TodoList" set list_id=null where list_id=list_uuid and user_id=auth.uid();
 delete from public.task_lists where id=list_uuid and user_id=auth.uid();
end; $$;

-- Timer state can only change through this server-clock-validated function.
create function public.focus_action(action text, session_uuid uuid default null, task bigint default null)
returns public.focus_sessions language plpgsql security definer set search_path='' as $$
declare s public.focus_sessions; seconds_left integer;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 if action='start' then
   if task is not null and not exists(select 1 from public."TodoList" where id=task and user_id=auth.uid() and deleted_at is null) then raise exception 'Task unavailable'; end if;
   insert into public.focus_sessions(user_id,task_id) values(auth.uid(),task) returning * into s;
   return s;
 end if;
 select * into s from public.focus_sessions where id=session_uuid and user_id=auth.uid() for update;
 if not found then raise exception 'Session unavailable'; end if;
 if action='complete' and s.status='completed' then return s; end if;
 if s.status not in ('running','paused') then raise exception 'Session is no longer active'; end if;
 seconds_left=case when s.status='running' then greatest(0,ceil(extract(epoch from s.ends_at-clock_timestamp()))::integer) else s.remaining_seconds end;
 if action='pause' and s.status='running' then
   update public.focus_sessions set status='paused',remaining_seconds=seconds_left,ends_at=null where id=s.id returning * into s;
 elsif action='resume' and s.status='paused' then
   update public.focus_sessions set status='running',ends_at=clock_timestamp()+make_interval(secs=>seconds_left) where id=s.id returning * into s;
 elsif action='reset' then
   update public.focus_sessions set status='paused',remaining_seconds=1500,ends_at=null,started_at=now() where id=s.id returning * into s;
 elsif action='complete' and seconds_left=0 then
   update public.focus_sessions set status='completed',remaining_seconds=0,completed_at=clock_timestamp() where id=s.id returning * into s;
 else raise exception 'Invalid timer action'; end if;
 return s;
end; $$;
revoke all on function public.bootstrap_workspace(),public.remove_list(uuid),public.focus_action(text,uuid,bigint) from public,anon;
grant execute on function public.bootstrap_workspace(),public.remove_list(uuid),public.focus_action(text,uuid,bigint) to authenticated;
revoke all on function public.task_completion_stamp() from public,anon;
commit;
create function public.server_clock() returns timestamptz language sql volatile set search_path='' as $$ select clock_timestamp(); $$;
revoke all on function public.server_clock() from public,anon;
grant execute on function public.server_clock() to authenticated;

commit;
