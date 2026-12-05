-- Run only in a disposable stack with the exact B005 and B006 schema.
\set ON_ERROR_STOP on
begin;
do $$begin
  if exists(select 1 from auth.users) or exists(select 1 from public.lesson_blocks)
    or exists(select 1 from algoacademy_private.lesson_teacher_notes)
    or exists(select 1 from public.lessons) then raise exception 'Expected empty fixture stack'; end if;
end $$;
insert into auth.users(id) values
('00000000-0000-4000-8000-0000000000a1'),('00000000-0000-4000-8000-0000000000b1');
\ir course_modules_lessons_fixture.sql
do $$begin
  if exists(select 1 from public.lessons where is_preview) then raise exception 'Preview must default closed'; end if;
end $$;
\ir lesson_blocks_fixture.sql
do $$declare r text; p text; bad jsonb; begin
  if exists(select 1 from pg_class where oid in ('public.lesson_blocks'::regclass,'algoacademy_private.lesson_teacher_notes'::regclass) and not (relrowsecurity and relforcerowsecurity)) then raise exception 'RLS missing'; end if;
  foreach r in array array['anon','authenticated','service_role','supabase_auth_admin'] loop
    if has_table_privilege(r,'public.lesson_blocks','SELECT') <> (r in ('anon','authenticated')) then raise exception 'Unexpected block read grant: %',r; end if;
    foreach p in array array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
      if has_table_privilege(r,'public.lesson_blocks',p) then raise exception 'Block write grant: % %',r,p; end if;
    end loop;
    foreach p in array array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
      if has_table_privilege(r,'algoacademy_private.lesson_teacher_notes',p) then raise exception 'Private note grant: % %',r,p; end if;
    end loop;
  end loop;
  foreach bad in array array['{}'::jsonb,'{"text":null}'::jsonb,'{"text":12}'::jsonb,'{"text":" "}'::jsonb,'{"text":"x","extra":"y"}'::jsonb,'[]'::jsonb,jsonb_build_object('text',repeat('a',16001))] loop
    begin
      insert into public.lesson_blocks(lesson_id,position,kind,payload) values ('30000000-0000-4000-8000-000000000001',10,'text',bad);
      raise exception 'Invalid text accepted';
    exception when check_violation then null; end;
  end loop;
  begin
    insert into public.lesson_blocks(lesson_id,position,kind,payload) values ('30000000-0000-4000-8000-000000000001',10,'code','{"language":"java","source":"x"}');
    raise exception 'Invalid language accepted';
  exception when check_violation then null; end;
  begin
    insert into public.lesson_blocks(lesson_id,position,kind,payload) values ('30000000-0000-4000-8000-000000000001',10,'callout','{"variant":"info","title":"Title"}');
    raise exception 'Missing callout content accepted';
  exception when check_violation then null; end;
  begin
    update public.lesson_blocks set schema_version=2;
    raise exception 'Invalid version accepted';
  exception when check_violation then null; end;
  begin
    update public.lesson_blocks set audience='teacher';
    raise exception 'Private audience accepted';
  exception when check_violation then null; end;
end $$;

set local role anon;
do $$begin
  if (select array_agg(kind order by position) from public.lesson_blocks) is distinct from array['text','code','callout']::text[] then raise exception 'Guest visibility wrong'; end if;
  begin
    perform 1 from algoacademy_private.lesson_teacher_notes;
    raise exception 'Guest note access allowed';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',true);
do $$begin
  if (select count(*) from public.lesson_blocks) <> 3 then raise exception 'Learner visibility wrong'; end if;
  begin
    perform 1 from algoacademy_private.lesson_teacher_notes;
    raise exception 'Learner note access allowed';
  exception when insufficient_privilege then null; end;
  begin
    update public.lessons set is_preview=true;
    raise exception 'Learner preview toggle allowed';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.lessons set is_preview=false where slug='b005-visible-cpp';
set local role anon;
do $$begin if exists(select 1 from public.lesson_blocks) then raise exception 'Closed preview visible'; end if; end $$;
reset role;
update public.lessons set is_preview=true where slug='b005-visible-cpp';
update public.cp_courses set status='archived' where slug='b005-cpp';
set local role authenticated;
do $$begin if exists(select 1 from public.lesson_blocks) then raise exception 'Archived ancestor visible'; end if; end $$;
reset role;
rollback;
do $$begin
  if exists(select 1 from auth.users) or exists(select 1 from public.lesson_blocks) or exists(select 1 from algoacademy_private.lesson_teacher_notes) then raise exception 'Fixtures escaped rollback'; end if;
end $$;
select 'PASS: B006 payload, preview access, private note isolation and rollback' as result;
