-- B005: read-only public metadata; no lesson content or author writes yet.
create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.cp_courses(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 3 and 200),
  position integer not null check (position >= 0),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint course_modules_position_unique unique (course_id,position) deferrable initially immediate
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete restrict,
  slug text not null check (char_length(slug) between 3 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(btrim(title)) between 3 and 200),
  position integer not null check (position >= 0),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  revision integer not null default 1 check (revision >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lessons_slug_unique unique (module_id,slug),
  constraint lessons_position_unique unique (module_id,position) deferrable initially immediate
);
-- The unique indexes above also cover the parent foreign keys.
alter table public.course_modules enable row level security;
alter table public.course_modules force row level security;
alter table public.lessons enable row level security;
alter table public.lessons force row level security;
revoke all on public.course_modules,public.lessons from public,anon,authenticated,service_role;
grant select on public.course_modules,public.lessons to anon,authenticated,service_role;
create policy course_modules_published_select on public.course_modules for select to anon,authenticated
using (status='published' and exists (
  select 1 from public.cp_courses c where c.id=course_modules.course_id and c.status='published'
));
create policy lessons_published_select on public.lessons for select to anon,authenticated
using (status='published' and exists (
  select 1 from public.course_modules m join public.cp_courses c on c.id=m.course_id
  where m.id=lessons.module_id and m.status='published' and c.status='published'
));
-- No SECURITY DEFINER helpers, no client mutations, no teacher notes or content.
