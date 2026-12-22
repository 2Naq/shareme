-- ============================================================================
-- ============================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.admin_emails (
  email text primary key
);
revoke all on table private.admin_emails from public, anon, authenticated;

create table if not exists public.shareme_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  display_name text not null default '' check (pg_catalog.char_length(display_name) <= 120),
  avatar_url text not null default '' check (pg_catalog.char_length(avatar_url) <= 1024),
  provider text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  note_limit integer not null default 300 check (note_limit >= 0 and note_limit <= 50000),
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shareme_profiles_email
  on public.shareme_profiles (email);

create index if not exists idx_shareme_profiles_role
  on public.shareme_profiles (role);

create or replace function private.is_root_owner_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.admin_emails ae
    where pg_catalog.lower(ae.email) = pg_catalog.lower(coalesce(p_email, ''))
  );
$$;

revoke all on function private.is_root_owner_email(text) from public, anon;

create or replace function private.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select (p.role = 'admin' and p.is_suspended = false)
      from public.shareme_profiles p
      where p.user_id = (select auth.uid())
    ),
    false
  );
$$;

revoke all on function private.is_current_user_admin() from public, anon;

create or replace function private.is_current_user_root_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select (
        p.role = 'admin'
        and p.is_suspended = false
        and private.is_root_owner_email(p.email)
      )
      from public.shareme_profiles p
      where p.user_id = (select auth.uid())
    ),
    false
  );
$$;

revoke all on function private.is_current_user_root_owner() from public, anon;

grant usage on schema private to authenticated;
grant execute on function private.is_root_owner_email(text) to authenticated;
grant execute on function private.is_current_user_admin() to authenticated;
grant execute on function private.is_current_user_root_owner() to authenticated;

create or replace function private.admin_note_metrics()
returns table (
  user_id uuid,
  active_notes bigint,
  deleted_notes bigint,
  bytes_used bigint,
  last_synced_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_current_user_admin() then
    raise exception 'Truy cập bị từ chối: Yêu cầu quyền Quản trị viên (Admin).'
      using errcode = '42501';
  end if;

  return query
  select
    n.user_id,
    count(*) filter (where n.deleted_at is null) as active_notes,
    count(*) filter (where n.deleted_at is not null) as deleted_notes,
    coalesce(sum(pg_catalog.pg_column_size(n.*)), 0)::bigint as bytes_used,
    max(n.synced_at) as last_synced_at
  from public.shareme_notes n
  group by n.user_id;
end;
$$;

revoke all on function private.admin_note_metrics() from public, anon;
grant execute on function private.admin_note_metrics() to authenticated;

revoke all on table public.shareme_profiles from public, anon, authenticated;
grant select, update on table public.shareme_profiles to authenticated;

alter table public.shareme_profiles enable row level security;

drop policy if exists "Users can read own profile or admin reads all" on public.shareme_profiles;
create policy "Users can read own profile or admin reads all"
  on public.shareme_profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id or private.is_current_user_admin());

drop policy if exists "Users update own name or admin updates account" on public.shareme_profiles;
create policy "Users update own name or admin updates account"
  on public.shareme_profiles
  for update
  to authenticated
  using (
    ((select auth.uid()) = user_id and is_suspended = false)
    or private.is_current_user_admin()
  )
  with check (
    ((select auth.uid()) = user_id and is_suspended = false)
    or private.is_current_user_admin()
  );

create or replace function public.guard_shareme_profiles_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_caller uuid;
  v_is_admin boolean;
  v_caller_is_owner boolean;
  v_target_is_owner boolean;
begin
  if current_user in ('anon', 'authenticated') then
    v_caller := (select auth.uid());
    v_is_admin := private.is_current_user_admin();
    v_caller_is_owner := private.is_current_user_root_owner();
    v_target_is_owner := private.is_root_owner_email(old.email);

    if not v_is_admin then
      if new.user_id is distinct from old.user_id
         or new.email is distinct from old.email
         or new.provider is distinct from old.provider
         or new.role is distinct from old.role
         or new.note_limit is distinct from old.note_limit
         or new.is_suspended is distinct from old.is_suspended
         or new.created_at is distinct from old.created_at
      then
        raise exception 'Không có quyền thay đổi hạn mức hoặc quyền hạn tài khoản.'
          using errcode = '42501';
      end if;
    else
      if new.user_id is distinct from old.user_id
         or new.email is distinct from old.email
         or new.provider is distinct from old.provider
         or new.created_at is distinct from old.created_at
      then
        raise exception 'Không được phép thay đổi định danh gốc của tài khoản.'
          using errcode = '42501';
      end if;

      if v_target_is_owner then
        if new.role <> 'admin' or new.is_suspended = true then
          raise exception 'Tài khoản Chủ sở hữu được bảo vệ tuyệt đối, không ai có thể hạ quyền hắn.'
            using errcode = '42501';
        end if;
        if old.user_id is distinct from v_caller then
          raise exception 'Mày tính làm gì đó homie.'
            using errcode = '42501';
        end if;
      end if;

      if old.user_id = v_caller then
        if new.is_suspended = true then
          raise exception 'Không thể tự khóa tài khoản Quản trị viên đang đăng nhập.'
            using errcode = '22023';
        end if;
        if new.role <> 'admin' then
          raise exception 'Không thể tự gỡ quyền Admin của chính bạn.'
            using errcode = '22023';
        end if;
      end if;

      if not v_caller_is_owner then
        if new.role is distinct from old.role then
          raise exception 'Chỉ Chủ sở hữu gốc mới có quyền cấp hoặc thu hồi quyền Admin.'
            using errcode = '42501';
        end if;
        if old.role = 'admin' and old.user_id is distinct from v_caller then
          raise exception 'Quản trị viên không thể chỉnh sửa hoặc khóa một Quản trị viên khác.'
            using errcode = '42501';
        end if;
      end if;
    end if;
  end if;

  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists trg_guard_shareme_profiles_update on public.shareme_profiles;
create trigger trg_guard_shareme_profiles_update
  before update on public.shareme_profiles
  for each row
  execute function public.guard_shareme_profiles_update();

create or replace function private.sync_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_name text;
  v_avatar text;
  v_provider text;
  v_is_verified_admin boolean;
begin
  v_email := pg_catalog.lower(coalesce(new.email, ''));
  v_name := pg_catalog.left(
    pg_catalog.btrim(
      coalesce(
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'name',
        new.raw_user_meta_data->>'user_name',
        pg_catalog.split_part(v_email, '@', 1),
        'Người dùng'
      )
    ),
    120
  );
  v_avatar := pg_catalog.left(
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    1024
  );
  v_provider := coalesce(new.raw_app_meta_data->>'provider', 'email');

  v_is_verified_admin := (
    new.email_confirmed_at is not null
    and private.is_root_owner_email(v_email)
  );

  insert into public.shareme_profiles (
    user_id,
    email,
    display_name,
    avatar_url,
    provider,
    role,
    note_limit,
    created_at,
    updated_at
  )
  values (
    new.id,
    v_email,
    v_name,
    v_avatar,
    v_provider,
    case when v_is_verified_admin then 'admin' else 'user' end,
    300,
    coalesce(new.created_at, pg_catalog.now()),
    pg_catalog.now()
  )
  on conflict (user_id) do update
  set
    email = excluded.email,
    avatar_url = case
      when public.shareme_profiles.avatar_url = '' then excluded.avatar_url
      else public.shareme_profiles.avatar_url
    end,
    provider = excluded.provider,
    role = case
      when v_is_verified_admin then 'admin'
      else public.shareme_profiles.role
    end,
    updated_at = pg_catalog.now();

  return new;
end;
$$;

revoke all on function private.sync_auth_user_profile() from public, anon, authenticated;

drop trigger if exists trg_on_auth_user_sync_profile on auth.users;
create trigger trg_on_auth_user_sync_profile
  after insert or update of email, email_confirmed_at, raw_user_meta_data, raw_app_meta_data
  on auth.users
  for each row
  execute function private.sync_auth_user_profile();

drop policy if exists "Users can delete own notes" on public.shareme_notes;
drop policy if exists "Users can delete own notes or admin purges spam" on public.shareme_notes;
create policy "Users can delete own notes or admin purges spam"
  on public.shareme_notes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id or private.is_current_user_admin());

create or replace function public.update_own_display_name(p_display_name text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid;
  v_clean text;
  v_row public.shareme_profiles;
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Chưa đăng nhập.' using errcode = '42501';
  end if;

  v_clean := pg_catalog.btrim(coalesce(p_display_name, ''));
  if pg_catalog.char_length(v_clean) < 1 or pg_catalog.char_length(v_clean) > 120 then
    raise exception 'Tên hiển thị phải từ 1 đến 120 ký tự.' using errcode = '22023';
  end if;

  update public.shareme_profiles
  set display_name = v_clean
  where user_id = v_uid
    and is_suspended = false
  returning * into v_row;

  if v_row.user_id is null then
    raise exception 'Không thể cập nhật hồ sơ.' using errcode = '42501';
  end if;

  return pg_catalog.to_jsonb(v_row);
end;
$$;

revoke all on function public.update_own_display_name(text) from public, anon;
grant execute on function public.update_own_display_name(text) to authenticated;

create or replace function public.admin_list_accounts(p_search text default '')
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_q text;
  v_summary jsonb;
  v_accounts jsonb;
begin
  if not private.is_current_user_admin() then
    raise exception 'Truy cập bị từ chối: Yêu cầu quyền Quản trị viên (Admin).'
      using errcode = '42501';
  end if;

  v_q := pg_catalog.lower(pg_catalog.btrim(coalesce(p_search, '')));

  select pg_catalog.jsonb_build_object(
    'total_users', (select count(*) from public.shareme_profiles),
    'suspended_users', (select count(*) from public.shareme_profiles where is_suspended = true),
    'admin_users', (select count(*) from public.shareme_profiles where role = 'admin'),
    'total_active_notes', coalesce((select sum(m.active_notes) from private.admin_note_metrics() m), 0),
    'total_storage_bytes', coalesce((select sum(m.bytes_used) from private.admin_note_metrics() m), 0),
    'caller_is_owner', private.is_current_user_root_owner()
  )
  into v_summary;

  select coalesce(pg_catalog.jsonb_agg(row_data), '[]'::jsonb)
  into v_accounts
  from (
    select
      p.user_id,
      p.email,
      p.display_name,
      p.avatar_url,
      p.provider,
      p.role,
      private.is_root_owner_email(p.email) as is_owner,
      p.note_limit,
      p.is_suspended,
      p.created_at,
      p.updated_at,
      coalesce(stats.active_notes, 0) as active_notes_count,
      coalesce(stats.deleted_notes, 0) as deleted_notes_count,
      coalesce(stats.bytes_used, 0) as storage_bytes,
      stats.last_synced_at
    from public.shareme_profiles p
    left join private.admin_note_metrics() stats on stats.user_id = p.user_id
    where v_q = ''
       or pg_catalog.lower(p.email) like '%' || v_q || '%'
       or pg_catalog.lower(p.display_name) like '%' || v_q || '%'
    order by
      case when private.is_root_owner_email(p.email) then 0 when p.role = 'admin' then 1 else 2 end asc,
      coalesce(stats.active_notes, 0) desc,
      p.created_at desc
    limit 500
  ) row_data;

  return pg_catalog.jsonb_build_object(
    'summary', v_summary,
    'accounts', v_accounts
  );
end;
$$;

revoke all on function public.admin_list_accounts(text) from public, anon;
grant execute on function public.admin_list_accounts(text) to authenticated;

create or replace function public.admin_update_account(
  p_target_user_id uuid,
  p_display_name text,
  p_note_limit integer,
  p_is_suspended boolean,
  p_role text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_clean_name text;
  v_updated public.shareme_profiles;
begin
  if not private.is_current_user_admin() then
    raise exception 'Truy cập bị từ chối: Yêu cầu quyền Quản trị viên (Admin).'
      using errcode = '42501';
  end if;

  v_clean_name := pg_catalog.btrim(coalesce(p_display_name, ''));

  if pg_catalog.char_length(v_clean_name) < 1 or pg_catalog.char_length(v_clean_name) > 120 then
    raise exception 'Tên người dùng phải từ 1 đến 120 ký tự.' using errcode = '22023';
  end if;

  if p_note_limit is null or p_note_limit < 0 or p_note_limit > 50000 then
    raise exception 'Giới hạn ghi chú phải nằm trong khoảng 0 đến 50.000.' using errcode = '22023';
  end if;

  if p_role is not null and p_role not in ('user', 'admin') then
    raise exception 'Quyền (role) không hợp lệ.' using errcode = '22023';
  end if;

  update public.shareme_profiles
  set
    display_name = v_clean_name,
    note_limit = p_note_limit,
    is_suspended = coalesce(p_is_suspended, false),
    role = coalesce(p_role, public.shareme_profiles.role)
  where user_id = p_target_user_id
  returning * into v_updated;

  if v_updated.user_id is null then
    raise exception 'Không tìm thấy tài khoản cần cập nhật.' using errcode = 'P0002';
  end if;

  return pg_catalog.to_jsonb(v_updated);
end;
$$;

revoke all on function public.admin_update_account(uuid, text, integer, boolean, text) from public, anon;
grant execute on function public.admin_update_account(uuid, text, integer, boolean, text) to authenticated;

create or replace function public.admin_purge_user_notes(p_target_user_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_deleted integer;
  v_target_email text;
  v_target_role text;
begin
  if not private.is_current_user_admin() then
    raise exception 'Truy cập bị từ chối: Yêu cầu quyền Quản trị viên (Admin).'
      using errcode = '42501';
  end if;

  select p.email, p.role
  into v_target_email, v_target_role
  from public.shareme_profiles p
  where p.user_id = p_target_user_id;

  if private.is_root_owner_email(v_target_email) and p_target_user_id is distinct from (select auth.uid()) then
    raise exception 'Không được phép xóa dữ liệu của Chủ sở hữu gốc (Owner).'
      using errcode = '42501';
  end if;

  if v_target_role = 'admin' and not private.is_current_user_root_owner() and p_target_user_id is distinct from (select auth.uid()) then
    raise exception 'Chỉ Chủ sở hữu gốc (Owner) mới có quyền xử lý dữ liệu của Quản trị viên khác.'
      using errcode = '42501';
  end if;

  delete from public.shareme_notes
  where user_id = p_target_user_id;

  get diagnostics v_deleted = row_count;

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'deleted_count', v_deleted
  );
end;
$$;

revoke all on function public.admin_purge_user_notes(uuid) from public, anon;
grant execute on function public.admin_purge_user_notes(uuid) to authenticated;
