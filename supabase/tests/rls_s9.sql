-- Sprint 9 test: attachments RLS, per-expense / per-note limits, delete queue, storage policies.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000aaaa', 'a@test.dev', '{"full_name": "User A"}'),
  ('00000000-0000-0000-0000-00000000bbbb', 'b@test.dev', '{"full_name": "User B"}');

set local role authenticated;
set local request.jwt.claims =
  '{"sub": "00000000-0000-0000-0000-00000000aaaa", "session_id": "00000000-0000-0000-0000-100000000001", "role": "authenticated"}';
select is_empty($$ select * from public.register_device('00000000-0000-0000-0000-200000000001', 'A phone') $$, 'A signs in');
reset role;
set local role authenticated;
set local request.jwt.claims =
  '{"sub": "00000000-0000-0000-0000-00000000bbbb", "session_id": "00000000-0000-0000-0000-100000000002", "role": "authenticated"}';
select is_empty($$ select * from public.register_device('00000000-0000-0000-0000-200000000002', 'B phone') $$, 'B signs in');
reset role;

insert into public.expense_categories (id, user_id, name, icon, color) values
  ('00000000-0000-0000-0000-600000000001', '00000000-0000-0000-0000-00000000aaaa', 'Work', 'tag', 'mint');
insert into public.expenses (id, user_id, category_id, amount, spent_on) values
  ('00000000-0000-0000-0000-700000000001', '00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-600000000001', 1000, '2026-12-02');
insert into public.notes (id, user_id, title) values
  ('00000000-0000-0000-0000-800000000001', '00000000-0000-0000-0000-00000000aaaa', 'n');

set local role authenticated;
set local request.jwt.claims =
  '{"sub": "00000000-0000-0000-0000-00000000aaaa", "session_id": "00000000-0000-0000-0000-100000000001", "role": "authenticated"}';

select lives_ok($$
  insert into public.attachments (id, expense_id, path, width, height, bytes) values
    ('00000000-0000-0000-0000-a00000000001', '00000000-0000-0000-0000-700000000001', '00000000-0000-0000-0000-00000000aaaa/1.jpg', 1280, 720, 100000),
    ('00000000-0000-0000-0000-a00000000002', '00000000-0000-0000-0000-700000000001', '00000000-0000-0000-0000-00000000aaaa/2.jpg', 1280, 720, 100000),
    ('00000000-0000-0000-0000-a00000000003', '00000000-0000-0000-0000-700000000001', '00000000-0000-0000-0000-00000000aaaa/3.jpg', 1280, 720, 100000) $$,
  'A adds 3 photos to an expense');
select throws_ok($$
  insert into public.attachments (expense_id, path, width, height, bytes) values
    ('00000000-0000-0000-0000-700000000001', '00000000-0000-0000-0000-00000000aaaa/4.jpg', 1280, 720, 100000) $$,
  'P0001', 'attachment_limit', 'the 4th photo of an expense is refused');
select lives_ok($$
  insert into public.attachments (note_id, path, width, height, bytes)
  select '00000000-0000-0000-0000-800000000001', '00000000-0000-0000-0000-00000000aaaa/n' || i || '.jpg', 1, 1, 1
  from generate_series(1, 5) i $$,
  'A adds 5 photos to a note');
select throws_ok($$
  insert into public.attachments (note_id, path, width, height, bytes) values
    ('00000000-0000-0000-0000-800000000001', '00000000-0000-0000-0000-00000000aaaa/n6.jpg', 1, 1, 1) $$,
  'P0001', 'attachment_limit', 'the 6th photo of a note is refused');

reset role;
set local role authenticated;
set local request.jwt.claims =
  '{"sub": "00000000-0000-0000-0000-00000000bbbb", "session_id": "00000000-0000-0000-0000-100000000002", "role": "authenticated"}';

select is_empty($$ select * from public.attachments $$, 'B reads none of A''s photos');
select throws_ok($$
  insert into public.attachments (expense_id, path, width, height, bytes) values
    ('00000000-0000-0000-0000-700000000001', '00000000-0000-0000-0000-00000000bbbb/x.jpg', 1, 1, 1) $$,
  '42501', null, 'B cannot attach to A''s expense');
select throws_ok($$ select * from public.attachment_deletes $$, '42501', null, 'B cannot read the delete queue');
select is_empty($$ select * from storage.objects where bucket_id = 'attachments' $$, 'B sees no files of A');

reset role;
-- Deleting the expense cascades to its photos and queues the files (and thumbnails) for cleanup.
delete from public.expenses where id = '00000000-0000-0000-0000-700000000001';
select is((select count(*)::int from public.attachment_deletes), 6, 'cascade queues 3 files + 3 thumbnails');
select is((select count(*)::int from public.attachments where expense_id is not null), 0, 'cascade removed the expense photos');

-- Cleanup functions: a user sees and clears only the queue rows inside their own folder.
insert into public.attachment_deletes (path) values
  ('00000000-0000-0000-0000-00000000bbbb/old.jpg'), ('00000000-0000-0000-0000-00000000bbbb/old_t.jpg');
set local role authenticated;
set local request.jwt.claims =
  '{"sub": "00000000-0000-0000-0000-00000000bbbb", "session_id": "00000000-0000-0000-0000-100000000002", "role": "authenticated"}';
select is((select count(*)::int from public.my_attachment_deletes()), 2, 'B lists only own queued files');
select lives_ok($$ select public.clear_attachment_deletes(array['00000000-0000-0000-0000-00000000bbbb/old.jpg']) $$, 'B clears own row');
select lives_ok($$ select public.clear_attachment_deletes(
  array['00000000-0000-0000-0000-00000000aaaa/1.jpg']) $$, 'B cannot clear A rows (silently ignored)');
reset role;
select is((select count(*)::int from public.attachment_deletes where path like '00000000-0000-0000-0000-00000000aaaa/%'), 6, 'A rows are untouched');
select is((select count(*)::int from public.attachment_deletes where path like '00000000-0000-0000-0000-00000000bbbb/%'), 1, 'only B own row left');

select * from finish();
rollback;
