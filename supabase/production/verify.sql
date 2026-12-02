-- Read-only, after migrations and BEFORE any production signup.
-- Every row count must be zero; all six RLS flags must be true.
select 'auth.users' as relation, count(*) as rows from auth.users
union all select 'TodoList', count(*) from public."TodoList"
union all select 'task_lists', count(*) from public.task_lists
union all select 'profiles', count(*) from public.profiles
union all select 'reflections', count(*) from public.reflections
union all select 'day_focus', count(*) from public.day_focus
union all select 'focus_sessions', count(*) from public.focus_sessions;

select relname, relrowsecurity as rls_enabled
from pg_class where oid in (
  'public."TodoList"'::regclass, 'public.task_lists'::regclass,
  'public.profiles'::regclass, 'public.reflections'::regclass,
  'public.day_focus'::regclass, 'public.focus_sessions'::regclass
) order by relname;

-- No anonymous table grants should be returned.
select table_name, privilege_type from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'anon'
and table_name in ('TodoList','task_lists','profiles','reflections','day_focus','focus_sessions');
