-- ============================================================================
-- ShareMe Take Note & Web Clipper Schema (Supabase PostgreSQL + RLS)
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
  updated_at timestamptz not null default now()
);

create index if not exists idx_shareme_notes_user_updated
  on public.shareme_notes (user_id, updated_at desc);

create index if not exists idx_shareme_notes_user_url
  on public.shareme_notes (user_id, url);

-- Tự động cập nhật cột updated_at nếu sửa trực tiếp trên DB (cố định search_path chuẩn bảo mật)
create or replace function public.handle_shareme_notes_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.updated_at is null or new.updated_at < old.updated_at then
    new.updated_at = pg_catalog.now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_shareme_notes_updated_at on public.shareme_notes;
create trigger trg_shareme_notes_updated_at
  before update on public.shareme_notes
  for each row
  execute function public.handle_shareme_notes_updated_at();

-- Phân quyền bảng rõ ràng cho Data API: chỉ role authenticated được truy cập qua RLS, anon không được đụng vào bảng
revoke all on table public.shareme_notes from anon;
grant select, insert, update, delete on table public.shareme_notes to authenticated;

-- Bật Row Level Security (RLS): Mỗi người dùng CHỈ đọc/ghi được ghi chú của chính mình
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

-- Hàm RPC nhẹ (SECURITY INVOKER, không chạm dữ liệu người dùng) cho GitHub Actions gọi 3 ngày/lần chống ngủ đông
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
