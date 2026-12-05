\set ON_ERROR_STOP on
begin;
\ir ../../supabase/migrations/20261205115210_user_roles_foundation.sql
\ir user_roles_behavior.sql
\ir user_roles_auth_cascade_ci.sql
rollback;
do $$begin
if to_regclass('public.user_roles') is not null or to_regnamespace('algoacademy_private') is not null or exists(select 1 from auth.users) then
raise exception 'Role candidate or fixture escaped rollback';
end if;
end $$;
select 'PASS: role foundation regression and rollback' as result;
