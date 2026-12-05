-- B006 candidate: public preview blocks and isolated instructor notes.
alter table public.lessons add column is_preview boolean not null default false;

create table public.lesson_blocks (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete restrict,
  position integer not null check (position >= 0),
  kind text not null check (kind in ('text','code','callout')),
  schema_version integer not null default 1 check (schema_version = 1),
  audience text not null default 'learner' check (audience = 'learner'),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lesson_blocks_position_unique unique (lesson_id,position) deferrable initially immediate,
  constraint lesson_blocks_payload_v1 check (
    jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 65536
    and coalesce(case kind
      when 'text' then
        jsonb_typeof(payload->'text') = 'string'
        and char_length(payload->>'text') between 1 and 16000
        and payload->>'text' ~ '[^[:space:]]'
        and payload - 'text' = '{}'::jsonb
      when 'code' then
        payload->>'language' in ('cpp','python')
        and jsonb_typeof(payload->'source') = 'string'
        and char_length(payload->>'source') between 1 and 16000
        and payload->>'source' ~ '[^[:space:]]'
        and payload - array['language','source'] = '{}'::jsonb
      when 'callout' then
        payload->>'variant' in ('info','warning','mistake','tip')
        and jsonb_typeof(payload->'title') = 'string'
        and char_length(payload->>'title') between 1 and 200
        and payload->>'title' ~ '[^[:space:]]'
        and jsonb_typeof(payload->'content') = 'string'
        and char_length(payload->>'content') between 1 and 8000
        and payload->>'content' ~ '[^[:space:]]'
        and payload - array['variant','title','content'] = '{}'::jsonb
      else false end, false)
  )
);

create table algoacademy_private.lesson_teacher_notes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete restrict,
  position integer not null check (position >= 0),
  note_text text not null check (char_length(note_text) between 1 and 16000 and note_text ~ '[^[:space:]]'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lesson_id,position)
);

alter table public.lesson_blocks enable row level security;
alter table public.lesson_blocks force row level security;
alter table algoacademy_private.lesson_teacher_notes enable row level security;
alter table algoacademy_private.lesson_teacher_notes force row level security;
revoke all on public.lesson_blocks from public,anon,authenticated,service_role,supabase_auth_admin;
grant select on public.lesson_blocks to anon,authenticated;
revoke all on algoacademy_private.lesson_teacher_notes from public,anon,authenticated,service_role,supabase_auth_admin;

create policy lesson_blocks_preview_select on public.lesson_blocks
for select to anon,authenticated
using (audience = 'learner' and exists (
  select 1 from public.lessons l
  join public.course_modules m on m.id = l.module_id
  join public.cp_courses c on c.id = m.course_id
  where l.id = lesson_blocks.lesson_id
    and l.is_preview and l.status = 'published'
    and m.status = 'published' and c.status = 'published'
));
-- No direct application writes, enrollment access or teacher-note read policy.
