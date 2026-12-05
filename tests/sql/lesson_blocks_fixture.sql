-- Apply after B005 fixture. Keep Python published but preview closed.
update public.lessons set is_preview = true where slug <> 'b005-visible-python';
insert into public.lesson_blocks(lesson_id,position,kind,payload)
select id,0,'text',jsonb_build_object('text','Fixture for ' || slug) from public.lessons;
insert into public.lesson_blocks(lesson_id,position,kind,payload) values
('30000000-0000-4000-8000-000000000001',1,'code','{"language":"cpp","source":"int main() {}"}'),
('30000000-0000-4000-8000-000000000001',2,'callout','{"variant":"tip","title":"Complexity","content":"Remember logarithmic time"}');
insert into algoacademy_private.lesson_teacher_notes(lesson_id,position,note_text)
values ('30000000-0000-4000-8000-000000000001',0,'Private instructor fixture');
