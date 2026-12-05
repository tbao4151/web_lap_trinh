\set ON_ERROR_STOP on
begin;
\ir course_modules_lessons_behavior.sql
rollback;
do $$begin if exists(select 1 from auth.users) or exists(select 1 from public.cp_courses) or exists(select 1 from public.course_modules) or exists(select 1 from public.lessons) then raise exception 'Fixture escaped rollback'; end if;end $$;
select 'PASS: nested RLS, write matrix, constraints, reorder, ancestor status and rollback' as result;
