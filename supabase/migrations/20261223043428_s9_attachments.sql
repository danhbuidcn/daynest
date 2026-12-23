-- Sprint 9: photo attachments for expenses and notes. Spec: docs/specs/sprint-9/feasibility.md §1.5
-- Additive only: older builds never touch these tables, so no min_version_code bump.

-- Limits live in app_config (one row), not in code.
alter table public.app_config
  add column photos_per_expense integer not null default 3 check (photos_per_expense >= 0),
  add column photos_per_note integer not null default 5 check (photos_per_note >= 0),
  add column photos_per_user integer not null default 100 check (photos_per_user >= 0);

-- attachments -----------------------------------------------------------------
create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  expense_id uuid references public.expenses (id) on delete cascade,
  note_id uuid references public.notes (id) on delete cascade,
  path text not null check (char_length(path) between 1 and 200),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  bytes integer not null check (bytes between 1 and 2097152),
  created_at timestamptz not null default now(),
  check (num_nonnulls(expense_id, note_id) = 1),
  -- Files live in the user's own folder: <user_id>/<attachment_id>.jpg
  check (path like user_id::text || '/%')
);

create index attachments_expense_idx on public.attachments (expense_id) where expense_id is not null;
create index attachments_note_idx on public.attachments (note_id) where note_id is not null;
create index attachments_user_idx on public.attachments (user_id);

alter table public.attachments enable row level security;

create policy "attachments: read own" on public.attachments
for select to authenticated
using (user_id = (select auth.uid()) and (select public.session_active()));

-- The parent must be the caller's own row (RLS on expenses/notes filters the subquery).
create policy "attachments: insert own" on public.attachments
for insert to authenticated
with check (
  user_id = (select auth.uid()) and (select public.session_active())
  and (expense_id is null or exists (select 1 from public.expenses e where e.id = expense_id and e.user_id = (select auth.uid())))
  and (note_id is null or exists (select 1 from public.notes n where n.id = note_id and n.user_id = (select auth.uid())))
);

create policy "attachments: delete own" on public.attachments
for delete to authenticated
using (user_id = (select auth.uid()) and (select public.session_active()));

-- No update: a photo is added or removed, never edited.
revoke all on public.attachments from anon, authenticated;
grant select, insert, delete on public.attachments to authenticated;

-- Limit trigger: counts rows per expense / note / user against app_config.
create function public.attachments_check_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  cfg public.app_config;
begin
  select * into cfg from public.app_config limit 1;
  if new.expense_id is not null
     and (select count(*) from public.attachments where expense_id = new.expense_id) >= cfg.photos_per_expense then
    raise exception 'attachment_limit' using errcode = 'P0001';
  end if;
  if new.note_id is not null
     and (select count(*) from public.attachments where note_id = new.note_id) >= cfg.photos_per_note then
    raise exception 'attachment_limit' using errcode = 'P0001';
  end if;
  if (select count(*) from public.attachments where user_id = new.user_id) >= cfg.photos_per_user then
    raise exception 'attachment_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger attachments_check_limit
before insert on public.attachments
for each row execute function public.attachments_check_limit();

-- attachment_deletes: queue of files whose row is gone (incl. cascade from expenses / notes / categories).
-- SQL cannot delete storage objects, so a cleanup job reads this table. Service role only.
create table public.attachment_deletes (
  path text primary key,
  deleted_at timestamptz not null default now()
);

alter table public.attachment_deletes enable row level security;
revoke all on public.attachment_deletes from anon, authenticated;

-- Runs for cascades too (also on account delete; harmless: delete-account empties the bucket itself).
create function public.attachments_queue_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.attachment_deletes (path) values (old.path), (regexp_replace(old.path, '\.jpg$', '_t.jpg'))
  on conflict do nothing;
  return old;
end;
$$;

revoke all on function public.attachments_queue_delete() from public, anon, authenticated;

create trigger attachments_queue_delete
after delete on public.attachments
for each row execute function public.attachments_queue_delete();

-- Storage: private bucket, <user_id>/<attachment_id>.jpg and <attachment_id>_t.jpg (thumbnail) -----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attachments', 'attachments', false, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

create policy "attachments: select own file" on storage.objects
for select to authenticated
using (
  bucket_id = 'attachments'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.session_active())
);

create policy "attachments: insert own file" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'attachments'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.session_active())
);

create policy "attachments: delete own file" on storage.objects
for delete to authenticated
using (
  bucket_id = 'attachments'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select public.session_active())
);
