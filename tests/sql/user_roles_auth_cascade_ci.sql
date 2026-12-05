-- Synthetic Auth identity only; bootstrap grants access to disposable auth.users.
insert into auth.users(id) values ('00000000-0000-4000-8000-00000000000c'),('00000000-0000-4000-8000-00000000000d');
insert into public.user_roles(user_id,role,assigned_by) values ('00000000-0000-4000-8000-00000000000d','teacher','00000000-0000-4000-8000-00000000000c');
set local role supabase_auth_admin;
delete from auth.users where id='00000000-0000-4000-8000-00000000000c';
delete from auth.users where id='00000000-0000-4000-8000-00000000000d';
reset role;
do $$begin
if exists(select 1 from public.user_roles) or exists(select 1 from auth.users) then raise exception 'Non-owner Auth cascade failed'; end if;
if (select count(*) from algoacademy_private.role_assignment_audit where db_actor='supabase_auth_admin' and operation in ('UPDATE','DELETE'))<>2 then raise exception 'Non-owner Auth cascade audit actor missing'; end if;
end $$;
