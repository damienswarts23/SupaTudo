-- Additive migration: existing records are neither deleted nor assigned to a user.
begin;
alter table public."TodoList"
  add column if not exists user_id uuid references auth.users(id),
  add column if not exists task_date date,
  add column if not exists position bigint not null default 0,
  add column if not exists deleted_at timestamptz;
create index if not exists todo_owner_date on public."TodoList" (user_id, task_date);
alter table public."TodoList" enable row level security;
-- Restrictive gates also constrain any pre-existing permissive policies.
create policy supatudo_owner_gate on public."TodoList" as restrictive
  for all to public using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy supatudo_owner_access on public."TodoList"
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
revoke all on public."TodoList" from anon;
grant select, insert, update, delete on public."TodoList" to authenticated;
grant usage, select on sequence public."TodoList_id_seq" to authenticated;

create table public.day_focus (
  user_id uuid not null references auth.users(id),
  date date not null,
  focus text not null default '' check (length(focus) <= 4000),
  primary key (user_id, date)
);
alter table public.day_focus enable row level security;
create policy focus_owner on public.day_focus for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.day_focus from anon;
grant select, insert, update, delete on public.day_focus to authenticated;

-- One transaction, with RLS enforced; clients cannot reorder another user's tasks.
create function public.reorder_tasks(task_ids text[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if cardinality(task_ids) > 10000 then raise exception 'Too many tasks'; end if;
  if exists (
    select 1 from unnest(task_ids) as requested(id)
    where not exists (select 1 from public."TodoList" t
      where t.id::text = requested.id and t.user_id = auth.uid() and t.deleted_at is null)
  ) then raise exception 'Task unavailable'; end if;
  update public."TodoList" t set position = requested.ordinality - 1
    from unnest(task_ids) with ordinality as requested(id, ordinality)
    where t.id::text = requested.id and t.user_id = auth.uid();
end;
$$;
revoke all on function public.reorder_tasks(text[]) from public, anon;
grant execute on function public.reorder_tasks(text[]) to authenticated;
commit;
