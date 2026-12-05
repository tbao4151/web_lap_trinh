do $$begin
if exists(select 1 from auth.users) or exists(select 1 from public.cp_courses) or exists(select 1 from public.course_modules) or exists(select 1 from public.lessons) then raise exception 'Use an empty disposable/authorized Development database for this fixture'; end if;
end $$;
do $$declare t text; r text; p text; begin
foreach t in array array['course_modules','lessons'] loop
if not (select relrowsecurity and relforcerowsecurity from pg_class where oid=to_regclass('public.'||t)) then raise exception 'RLS missing: %',t; end if;
if (select count(*) from pg_policies where schemaname='public' and tablename=t and cmd='SELECT')<>1 or exists(select 1 from pg_policies where schemaname='public' and tablename=t and cmd<>'SELECT') then raise exception 'Unexpected policy: %',t; end if;
foreach r in array array['anon','authenticated','service_role'] loop
if not has_table_privilege(r,'public.'||t,'SELECT') then raise exception 'Missing SELECT: % %',t,r; end if;
foreach p in array array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
if has_table_privilege(r,'public.'||t,p) then raise exception 'Unexpected privilege: % % %',t,r,p; end if;
end loop;
end loop;
if exists(select 1 from pg_class c,lateral aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a where c.oid=to_regclass('public.'||t) and a.grantee=0) then raise exception 'PUBLIC grant: %',t; end if;
end loop;
end $$;
insert into auth.users(id,raw_user_meta_data) values
('00000000-0000-4000-8000-0000000000a1','{"role":"admin"}'),
('00000000-0000-4000-8000-0000000000b1','{"role":"teacher"}');
\ir course_modules_lessons_fixture.sql
do $$begin
begin insert into public.course_modules(course_id,title,position) values ('90000000-0000-4000-8000-000000000001','Orphan module',0);raise exception 'Orphan module accepted';exception when foreign_key_violation then null;end;
begin insert into public.lessons(module_id,slug,title,position) values ('90000000-0000-4000-8000-000000000001','orphan-lesson','Orphan lesson',0);raise exception 'Orphan lesson accepted';exception when foreign_key_violation then null;end;
begin insert into public.course_modules(course_id,title,position) values ('10000000-0000-4000-8000-000000000001','Duplicate position',0);raise exception 'Duplicate module position accepted';exception when unique_violation then null;end;
begin insert into public.lessons(module_id,slug,title,position) values ('20000000-0000-4000-8000-000000000001','b005-visible-cpp','Duplicate slug',10);raise exception 'Duplicate lesson slug accepted';exception when unique_violation then null;end;
begin insert into public.lessons(module_id,slug,title,position) values ('20000000-0000-4000-8000-000000000001','duplicate-position','Duplicate position',0);raise exception 'Duplicate lesson position accepted';exception when unique_violation then null;end;
begin update public.course_modules set position=-1 where id='20000000-0000-4000-8000-000000000001';raise exception 'Negative position accepted';exception when check_violation then null;end;
begin update public.lessons set status='invalid' where id='30000000-0000-4000-8000-000000000001';raise exception 'Invalid status accepted';exception when check_violation then null;end;
begin update public.lessons set revision=0 where id='30000000-0000-4000-8000-000000000001';raise exception 'Invalid revision accepted';exception when check_violation then null;end;
begin delete from public.course_modules where id='20000000-0000-4000-8000-000000000001';raise exception 'Parent module deletion accepted';exception when foreign_key_violation then null;end;
begin delete from public.cp_courses where id='10000000-0000-4000-8000-000000000001';raise exception 'Parent course deletion accepted';exception when foreign_key_violation then null;end;
end $$;
set constraints course_modules_position_unique, lessons_position_unique deferred;
update public.course_modules set position=case position when 0 then 1 else 0 end where course_id='10000000-0000-4000-8000-000000000001' and position in (0,1);
update public.lessons set position=case position when 0 then 1 else 0 end where module_id='20000000-0000-4000-8000-000000000001' and position in (0,1);
set constraints course_modules_position_unique, lessons_position_unique immediate;
set local role anon;
do $$begin
if (select array_agg(id order by id) from public.course_modules) is distinct from array['20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000004']::uuid[] then raise exception 'Module visibility failed'; end if;
if (select array_agg(slug order by slug) from public.lessons) is distinct from array['b005-visible-cpp','b005-visible-python']::text[] then raise exception 'Lesson visibility failed'; end if;
if (select count(*) from public.cp_courses c join public.course_modules m on m.course_id=c.id join public.lessons l on l.module_id=m.id)<>2 then raise exception 'Nested join visibility failed'; end if;
begin insert into public.course_modules(course_id,title,position) values ('10000000-0000-4000-8000-000000000001','Forbidden insert',9);raise exception 'Module INSERT allowed';exception when insufficient_privilege then null;end;
begin update public.course_modules set course_id='10000000-0000-4000-8000-000000000002' where id='20000000-0000-4000-8000-000000000001';raise exception 'Module reparent allowed';exception when insufficient_privilege then null;end;
begin delete from public.course_modules where id='20000000-0000-4000-8000-000000000001';raise exception 'Module DELETE allowed';exception when insufficient_privilege then null;end;
begin insert into public.lessons(module_id,slug,title,position) values ('20000000-0000-4000-8000-000000000001','forbidden-test','Forbidden insert',9);raise exception 'Lesson INSERT allowed';exception when insufficient_privilege then null;end;
begin update public.lessons set module_id='20000000-0000-4000-8000-000000000004' where id='30000000-0000-4000-8000-000000000001';raise exception 'Lesson reparent allowed';exception when insufficient_privilege then null;end;
begin delete from public.lessons where id='30000000-0000-4000-8000-000000000001';raise exception 'Lesson DELETE allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',true);
do $$begin
if (select array_agg(id order by id) from public.course_modules) is distinct from array['20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000004']::uuid[] then raise exception 'Module visibility failed'; end if;
if (select array_agg(slug order by slug) from public.lessons) is distinct from array['b005-visible-cpp','b005-visible-python']::text[] then raise exception 'Lesson visibility failed'; end if;
if (select count(*) from public.cp_courses c join public.course_modules m on m.course_id=c.id join public.lessons l on l.module_id=m.id)<>2 then raise exception 'Nested join visibility failed'; end if;
begin insert into public.course_modules(course_id,title,position) values ('10000000-0000-4000-8000-000000000001','Forbidden insert',9);raise exception 'Module INSERT allowed';exception when insufficient_privilege then null;end;
begin update public.course_modules set course_id='10000000-0000-4000-8000-000000000002' where id='20000000-0000-4000-8000-000000000001';raise exception 'Module reparent allowed';exception when insufficient_privilege then null;end;
begin delete from public.course_modules where id='20000000-0000-4000-8000-000000000001';raise exception 'Module DELETE allowed';exception when insufficient_privilege then null;end;
begin insert into public.lessons(module_id,slug,title,position) values ('20000000-0000-4000-8000-000000000001','forbidden-test','Forbidden insert',9);raise exception 'Lesson INSERT allowed';exception when insufficient_privilege then null;end;
begin update public.lessons set module_id='20000000-0000-4000-8000-000000000004' where id='30000000-0000-4000-8000-000000000001';raise exception 'Lesson reparent allowed';exception when insufficient_privilege then null;end;
begin delete from public.lessons where id='30000000-0000-4000-8000-000000000001';raise exception 'Lesson DELETE allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000b1',true);
do $$begin
if (select array_agg(id order by id) from public.course_modules) is distinct from array['20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000004']::uuid[] then raise exception 'Module visibility failed'; end if;
if (select array_agg(slug order by slug) from public.lessons) is distinct from array['b005-visible-cpp','b005-visible-python']::text[] then raise exception 'Lesson visibility failed'; end if;
if (select count(*) from public.cp_courses c join public.course_modules m on m.course_id=c.id join public.lessons l on l.module_id=m.id)<>2 then raise exception 'Nested join visibility failed'; end if;
begin insert into public.course_modules(course_id,title,position) values ('10000000-0000-4000-8000-000000000001','Forbidden insert',9);raise exception 'Module INSERT allowed';exception when insufficient_privilege then null;end;
begin update public.course_modules set course_id='10000000-0000-4000-8000-000000000002' where id='20000000-0000-4000-8000-000000000001';raise exception 'Module reparent allowed';exception when insufficient_privilege then null;end;
begin delete from public.course_modules where id='20000000-0000-4000-8000-000000000001';raise exception 'Module DELETE allowed';exception when insufficient_privilege then null;end;
begin insert into public.lessons(module_id,slug,title,position) values ('20000000-0000-4000-8000-000000000001','forbidden-test','Forbidden insert',9);raise exception 'Lesson INSERT allowed';exception when insufficient_privilege then null;end;
begin update public.lessons set module_id='20000000-0000-4000-8000-000000000004' where id='30000000-0000-4000-8000-000000000001';raise exception 'Lesson reparent allowed';exception when insufficient_privilege then null;end;
begin delete from public.lessons where id='30000000-0000-4000-8000-000000000001';raise exception 'Lesson DELETE allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
-- Archiving an ancestor immediately hides descendants without changing them.
update public.cp_courses set status='archived' where id='10000000-0000-4000-8000-000000000001';
set local role anon;
do $$begin if (select array_agg(slug order by slug) from public.lessons) is distinct from array['b005-visible-python']::text[] then raise exception 'Course archive did not hide descendant'; end if; end $$;
reset role;
update public.course_modules set status='draft' where id='20000000-0000-4000-8000-000000000004';
set local role authenticated;
do $$begin if exists(select 1 from public.lessons) or exists(select 1 from public.course_modules) then raise exception 'Module draft did not hide descendant'; end if; end $$;
reset role;
