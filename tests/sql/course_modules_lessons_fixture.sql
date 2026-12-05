-- Disposable fixture; two user IDs must exist in auth.users.
insert into public.cp_courses(id,slug,title,language,level,status,author_id) values
('10000000-0000-4000-8000-000000000001','b005-cpp','Published C++','cpp','basic','published','00000000-0000-4000-8000-0000000000a1'),
('10000000-0000-4000-8000-000000000002','b005-python','Published Python','python','basic','published','00000000-0000-4000-8000-0000000000b1'),
('10000000-0000-4000-8000-000000000003','b005-draft','Draft course','cpp','basic','draft','00000000-0000-4000-8000-0000000000a1'),
('10000000-0000-4000-8000-000000000004','b005-archived','Archived course','python','basic','archived','00000000-0000-4000-8000-0000000000b1');
insert into public.course_modules(id,course_id,title,position,status) values
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Published C++ module',0,'published'),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Draft module',1,'draft'),
('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','Archived module',2,'archived'),
('20000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000002','Published Python module',0,'published'),
('20000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000003','Published under draft course',0,'published'),
('20000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000004','Published under archived course',0,'published');
insert into public.lessons(id,module_id,slug,title,position,status) values
('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','b005-visible-cpp','Visible C++',0,'published'),
('30000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000001','b005-hidden-draft','Draft lesson',1,'draft'),
('30000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000001','b005-hidden-archived','Archived lesson',2,'archived'),
('30000000-0000-4000-8000-000000000004','20000000-0000-4000-8000-000000000002','b005-hidden-module-draft','Under draft module',0,'published'),
('30000000-0000-4000-8000-000000000005','20000000-0000-4000-8000-000000000003','b005-hidden-module-archived','Under archived module',0,'published'),
('30000000-0000-4000-8000-000000000006','20000000-0000-4000-8000-000000000004','b005-visible-python','Visible Python',0,'published'),
('30000000-0000-4000-8000-000000000007','20000000-0000-4000-8000-000000000005','b005-hidden-course-draft','Under draft course',0,'published'),
('30000000-0000-4000-8000-000000000008','20000000-0000-4000-8000-000000000006','b005-hidden-course-archived','Under archived course',0,'published');
