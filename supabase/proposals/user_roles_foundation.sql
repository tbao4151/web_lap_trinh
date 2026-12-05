-- Review candidate for B002. Do not apply as a migration before review.
create schema algoacademy_private;
revoke all on schema algoacademy_private from public, anon, authenticated, service_role;
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('teacher','admin')),
  assigned_by uuid references auth.users(id) on delete set null,
  assigned_at timestamptz not null default now(),
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;
alter table public.user_roles force row level security;
revoke all on public.user_roles from public, anon, authenticated, service_role;
grant select on public.user_roles to service_role;
create index user_roles_assigned_by_idx on public.user_roles(assigned_by);
create table algoacademy_private.role_assignment_audit (
  id uuid primary key default gen_random_uuid(),
  operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  subject_user_id uuid not null,
  old_role text,
  new_role text,
  assigned_by uuid,
  db_actor name not null,
  recorded_at timestamptz not null default now()
);
alter table algoacademy_private.role_assignment_audit enable row level security;
alter table algoacademy_private.role_assignment_audit force row level security;
revoke all on algoacademy_private.role_assignment_audit from public, anon, authenticated, service_role;
create function algoacademy_private.audit_role_assignment()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
begin
  if TG_OP = 'INSERT' then
    insert into algoacademy_private.role_assignment_audit(operation, subject_user_id, new_role, assigned_by, db_actor)
    values (TG_OP, new.user_id, new.role, new.assigned_by, current_user);
    return new;
  elsif TG_OP = 'DELETE' then
    insert into algoacademy_private.role_assignment_audit(operation, subject_user_id, old_role, assigned_by, db_actor)
    values (TG_OP, old.user_id, old.role, old.assigned_by, current_user);
    return old;
  else
    if new.user_id <> old.user_id or new.role <> old.role or new.assigned_at <> old.assigned_at
       or (new.assigned_by is distinct from old.assigned_by and new.assigned_by is not null) then
      raise exception 'Role grants must be replaced through audited grant/revoke operations';
    end if;
    insert into algoacademy_private.role_assignment_audit(operation, subject_user_id, old_role, new_role, assigned_by, db_actor)
    values (TG_OP, new.user_id, old.role, new.role, new.assigned_by, current_user);
    return new;
  end if;
end
$$;
revoke all on function algoacademy_private.audit_role_assignment() from public, anon, authenticated, service_role;
create trigger user_roles_audit
after insert or update or delete on public.user_roles
for each row execute function algoacademy_private.audit_role_assignment();
