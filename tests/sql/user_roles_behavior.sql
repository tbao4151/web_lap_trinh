do $$
begin
 if exists(select 1 from auth.users) or to_regclass('public.user_roles') is null then raise exception 'Expected empty Development fixture'; end if;
 if exists(select 1 from pg_class where oid in ('public.user_roles'::regclass,'algoacademy_private.role_assignment_audit'::regclass) and not (relrowsecurity and relforcerowsecurity)) then raise exception 'RLS missing'; end if;
end $$;
insert into auth.users(id,raw_user_meta_data) values ('00000000-0000-4000-8000-00000000000a','{"role":"admin"}'),('00000000-0000-4000-8000-00000000000b','{"role":"teacher"}');
insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-00000000000b','teacher');
do $$declare r text; p text; begin
foreach r in array array['anon','authenticated','service_role','supabase_auth_admin'] loop
foreach p in array array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
if has_table_privilege(r,'public.user_roles',p) then raise exception 'Write privilege leaked: % %',r,p; end if;
end loop;
if has_schema_privilege(r,'algoacademy_private','USAGE') or has_table_privilege(r,'algoacademy_private.role_assignment_audit','SELECT') or has_function_privilege(r,'algoacademy_private.audit_role_assignment()','EXECUTE') then raise exception 'Private audit access leaked: %',r; end if;
end loop;
if has_table_privilege('anon','public.user_roles','SELECT') or has_table_privilege('authenticated','public.user_roles','SELECT') or has_table_privilege('supabase_auth_admin','public.user_roles','SELECT') or not has_table_privilege('service_role','public.user_roles','SELECT') then raise exception 'Role read privileges wrong'; end if;
if (select count(*) from algoacademy_private.role_assignment_audit)<>1 then raise exception 'Grant audit missing'; end if;
begin insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-00000000000a','owner'); raise exception 'Invalid role accepted'; exception when check_violation then null; end;
end $$;
set local role anon;
do $$begin
begin perform 1 from public.user_roles; raise exception 'Anon SELECT allowed'; exception when insufficient_privilege then null; end;
begin insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-00000000000a','admin'); raise exception 'Anon grant allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000a',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated","user_metadata":{"role":"admin"}}',true);
do $$begin
begin perform 1 from public.user_roles; raise exception 'Client SELECT allowed'; exception when insufficient_privilege then null; end;
begin insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-00000000000a','admin'); raise exception 'Client grant allowed'; exception when insufficient_privilege then null; end;
begin update public.user_roles set role='admin'; raise exception 'Client update allowed'; exception when insufficient_privilege then null; end;
begin delete from public.user_roles; raise exception 'Client revoke allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role service_role;
do $$begin
if (select count(*) from public.user_roles)<>1 or exists(select 1 from public.user_roles where user_id='00000000-0000-4000-8000-00000000000a') then raise exception 'Trusted role lookup incorrectly grants role'; end if;
begin insert into public.user_roles(user_id,role) values ('00000000-0000-4000-8000-00000000000a','admin'); raise exception 'Service grant allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
delete from public.user_roles where user_id='00000000-0000-4000-8000-00000000000b';
do $$begin
if exists(select 1 from public.user_roles) or (select count(*) from algoacademy_private.role_assignment_audit where operation='DELETE')<>1 then raise exception 'Revocation or audit failed'; end if;
end $$;
insert into public.user_roles(user_id,role,assigned_by) values ('00000000-0000-4000-8000-00000000000b','admin','00000000-0000-4000-8000-00000000000a');
delete from auth.users where id='00000000-0000-4000-8000-00000000000a';
do $$begin if not exists(select 1 from public.user_roles where role='admin' and assigned_by is null) then raise exception 'Grant provenance FK failed'; end if; end $$;
delete from auth.users where id='00000000-0000-4000-8000-00000000000b';
do $$begin
if exists(select 1 from public.user_roles) or exists(select 1 from auth.users) then raise exception 'Cascade failed'; end if;
if (select count(*) from algoacademy_private.role_assignment_audit)<>5 then raise exception 'Unexpected audit event count'; end if;
end $$;
do $$begin
if not exists (select 1 from pg_proc where oid='algoacademy_private.audit_role_assignment()'::regprocedure and prosecdef and proconfig @> array['search_path=pg_catalog']) then raise exception 'Audit function security configuration unexpected'; end if;
if exists (select 1 from pg_proc p,lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where p.oid='algoacademy_private.audit_role_assignment()'::regprocedure and a.grantee=0 and a.privilege_type='EXECUTE') then raise exception 'PUBLIC execute leaked'; end if;
end $$;
