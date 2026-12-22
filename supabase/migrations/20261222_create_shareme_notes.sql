-- ============================================================================
-- ShareMe Take Note & Web Clipper Schema (Supabase PostgreSQL + RLS + Anti-Abuse Quotas)
-- ============================================================================

create table if not exists public.shareme_notes (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  source_type text not null default 'internal' check (source_type in ('internal', 'external')),
  url text not null,
  page_title text not null default '',
  note_title text not null default '',
  content text not null default '',
  quote text not null default '',
  anchor jsonb not null default '{}'::jsonb,
  tags text[] not null default '{}',
  color text not null default 'amber',
  is_pinned boolean not null default false,
  deleted_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  synced_at timestamptz not null default now(),
  constraint chk_shareme_notes_url_len
    check (pg_catalog.char_length(url) between 1 and 2048),
  constraint chk_shareme_notes_page_title_len
    check (pg_catalog.char_length(page_title) <= 300),
  constraint chk_shareme_notes_note_title_len
    check (pg_catalog.char_length(note_title) <= 300),
  constraint chk_shareme_notes_quote_len
    check (pg_catalog.char_length(quote) <= 3000),
  constraint chk_shareme_notes_content_len
    check (pg_catalog.char_length(content) <= 8000),
  constraint chk_shareme_notes_color_valid
    check (color in ('amber', 'emerald', 'blue', 'rose', 'violet')),
  constraint chk_shareme_notes_tags_limit
    check (coalesce(pg_catalog.array_length(tags, 1), 0) <= 15 and pg_catalog.pg_column_size(tags) <= 1024),
  constraint chk_shareme_notes_anchor_size
    check (pg_catalog.pg_column_size(anchor) <= 2048)
);

create index if not exists idx_shareme_notes_user_updated
  on public.shareme_notes (user_id, updated_at desc);

create index if not exists idx_shareme_notes_user_url
  on public.shareme_notes (user_id, url);

create index if not exists idx_shareme_notes_user_synced
  on public.shareme_notes (user_id, synced_at desc);

-- Trigger kiểm soát Quota (tối đa 300 ghi chú/user), Rate Limit (60 ghi chú/phút) & giải phóng bộ nhớ bản ghi xóa mềm
create or replace function public.handle_shareme_notes_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  active_count integer;
  recent_burst integer;
begin
  new.synced_at := pg_catalog.now();

  if tg_op = 'UPDATE' then
    if new.updated_at is null or new.updated_at < old.updated_at then
      new.updated_at := pg_catalog.now();
    end if;
  end if;

  if new.deleted_at is not null then
    new.content := '';
    new.quote := '';
    new.note_title := '';
    new.page_title := '';
    new.anchor := '{}'::jsonb;
    new.tags := '{}';
    return new;
  end if;

  if tg_op = 'INSERT' then
    delete from public.shareme_notes
    where user_id = new.user_id
      and deleted_at is not null
      and deleted_at < pg_catalog.now() - interval '30 days';

    select count(*) into recent_burst
    from public.shareme_notes
    where user_id = new.user_id
      and synced_at > pg_catalog.now() - interval '1 minute';

    if recent_burst >= 60 then
      raise exception 'Tài khoản thao tác quá nhanh (giới hạn tối đa 60 ghi chú/phút để chống spam). Vui lòng thử lại sau ít phút.'
        using errcode = 'P0001';
    end if;

    select count(*) into active_count
    from public.shareme_notes
    where user_id = new.user_id
      and deleted_at is null;

    if active_count >= 300 then
      raise exception 'Tài khoản đã đạt hạn mức tối đa 300 ghi chú đồng bộ. Vui lòng xóa bớt ghi chú cũ hoặc tải bản sao lưu về máy.'
        using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_shareme_notes_updated_at on public.shareme_notes;
create trigger trg_shareme_notes_updated_at
  before insert or update on public.shareme_notes
  for each row
  execute function public.handle_shareme_notes_updated_at();

revoke all on table public.shareme_notes from anon;
grant select, insert, update, delete on table public.shareme_notes to authenticated;

alter table public.shareme_notes enable row level security;

drop policy if exists "Users can read own notes" on public.shareme_notes;
create policy "Users can read own notes"
  on public.shareme_notes
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own notes" on public.shareme_notes;
create policy "Users can insert own notes"
  on public.shareme_notes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own notes" on public.shareme_notes;
create policy "Users can update own notes"
  on public.shareme_notes
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own notes" on public.shareme_notes;
create policy "Users can delete own notes"
  on public.shareme_notes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.keepalive_ping()
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'ok', true,
    'ts', pg_catalog.now()
  );
$$;

grant execute on function public.keepalive_ping() to anon, authenticated;
