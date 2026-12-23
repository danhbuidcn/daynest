-- The queue table is service-role only, so the app cannot read it. These two functions let a signed-in
-- user list and clear the queued files inside their own folder (<user_id>/...), nothing else.

create function public.my_attachment_deletes()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select d.path
  from public.attachment_deletes d
  where (select public.session_active())
    and (storage.foldername(d.path))[1] = (select auth.uid())::text
  order by d.deleted_at
  limit 200;
$$;

create function public.clear_attachment_deletes(paths text[])
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.attachment_deletes d
  where (select public.session_active())
    and d.path = any (paths)
    and (storage.foldername(d.path))[1] = (select auth.uid())::text;
$$;

revoke all on function public.my_attachment_deletes() from public, anon;
revoke all on function public.clear_attachment_deletes(text[]) from public, anon;
grant execute on function public.my_attachment_deletes() to authenticated;
grant execute on function public.clear_attachment_deletes(text[]) to authenticated;
