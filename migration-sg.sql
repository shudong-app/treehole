-- ============================================================
-- 树洞 Supabase 迁移：新加坡新项目 neeshlngwllgbfpnshhq 完整建库
-- 用法：在新项目 SQL Editor 全选粘贴，一次运行。
-- 前提（SQL 之外，见 migration-sg-notes.md）：
--   1) Authentication 里开启 Anonymous sign-ins
--   2) 建管理员邮箱账号并给 app_metadata.role='admin'
--   3) 运行后手动 insert 一条自己的口令（本文件不写真实口令）
-- 说明：基础表 messages/comments/message_likes/content_reports/
-- visitor_profiles 旧库无建表 SQL 留档，字段按前端 index.html 推断；
-- 其余表/函数取现有 *.sql 各补丁的最终版合并。
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- 基础表（前端字段推断） ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  nickname text not null default '路过的朋友',
  gender text default 'secret',
  content text not null,
  is_hidden boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null,
  nickname text not null default '路过的朋友',
  content text not null,
  is_hidden boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_message_idx on public.comments(message_id, created_at);
create table if not exists public.message_likes (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (message_id, user_id)
);
create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null,
  target_id uuid not null,
  reporter_user_id uuid not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (target_type, target_id, reporter_user_id)
);
create table if not exists public.visitor_profiles (
  user_id uuid primary key,
  nickname text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- 照片墙（含 caption / is_admin 最终列） ----------
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  nickname text not null default '路过的朋友',
  path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  caption text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.photo_comments (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null,
  nickname text not null default '路过的朋友',
  content text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- 口令门 ----------
create table if not exists public.passcodes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  label text,
  created_at timestamptz not null default now()
);
-- 运行后手动执行（把占位换成自己的口令，不要用旧测试口令）：
-- insert into public.passcodes(code,label) values ('<你的口令>','管理员') on conflict (code) do nothing;
create table if not exists public.unlocked_users (
  user_id uuid primary key,
  code text not null,
  unlocked_at timestamptz not null default now()
);
create table if not exists public.unlock_attempts (
  user_id uuid primary key,
  fails int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
create or replace function public.is_unlocked()
returns boolean language sql security definer set search_path=public stable as $$
  select (auth.jwt()->'app_metadata'->>'role')='admin'
    or exists (select 1 from public.unlocked_users u
      join public.passcodes pc on pc.code=u.code
      where u.user_id=auth.uid());
$$;
grant execute on function public.is_unlocked() to anon, authenticated;
create or replace function public.check_passcode(p_code text)
returns boolean language sql security definer set search_path=public as $$
  select exists(select 1 from public.passcodes where code=p_code);
$$;
grant execute on function public.check_passcode(text) to anon, authenticated;

create or replace function public.unlock_treehole(p_code text)
returns boolean language plpgsql security definer set search_path=public as $$
declare a record;
begin
  if auth.uid() is null then return false; end if;
  select * into a from public.unlock_attempts where user_id=auth.uid();
  if a.locked_until is not null and a.locked_until > now() then return false; end if;
  if not exists(select 1 from public.passcodes where code=p_code) then
    insert into public.unlock_attempts(user_id,fails,locked_until,updated_at)
    values (auth.uid(),1,null,now())
    on conflict (user_id) do update set
      fails = case when public.unlock_attempts.locked_until is not null and public.unlock_attempts.locked_until <= now() then 1 else public.unlock_attempts.fails+1 end,
      locked_until = case when (case when public.unlock_attempts.locked_until is not null and public.unlock_attempts.locked_until <= now() then 1 else public.unlock_attempts.fails+1 end) >= 8 then now()+interval '30 minutes' else null end,
      updated_at=now();
    return false;
  end if;
  delete from public.unlock_attempts where user_id=auth.uid();
  insert into public.unlocked_users(user_id,code) values (auth.uid(),p_code)
    on conflict (user_id) do update set code=excluded.code, unlocked_at=now();
  return true;
end $$;
grant execute on function public.unlock_treehole(text) to anon, authenticated;


-- ---------- 设置 ----------
create table if not exists public.settings (
  key text primary key,
  value text not null
);
insert into public.settings(key,value) values ('badge_text','主')
  on conflict (key) do nothing;
-- 公告 announcement/announcement_at、冻结找回 recovery_frozen 由前端 upsert，无需预置

-- 私信：会话 + 消息，只有会话双方可见，仍受口令门限制
create table if not exists public.dm_conversations (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null,
  user_b uuid not null,
  nick_a text,
  nick_b text,
  last_text text,
  last_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_a, user_b)
);
create table if not exists public.dm_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.dm_conversations(id) on delete cascade,
  sender_id uuid not null,
  nickname text,
  content text not null check (char_length(content) between 1 and 500),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists dm_messages_conv_idx on public.dm_messages(conversation_id, created_at);
alter table public.dm_conversations enable row level security;
alter table public.dm_messages enable row level security;
grant select, insert, update, delete on public.dm_conversations to anon, authenticated;
grant select, insert, update, delete on public.dm_messages to anon, authenticated;

drop policy if exists "dm_conv_select" on public.dm_conversations;
create policy "dm_conv_select" on public.dm_conversations for select
  using (auth.uid() in (user_a, user_b));
drop policy if exists "dm_conv_insert" on public.dm_conversations;
create policy "dm_conv_insert" on public.dm_conversations for insert
  with check (auth.uid() in (user_a, user_b));
drop policy if exists "dm_conv_update" on public.dm_conversations;
create policy "dm_conv_update" on public.dm_conversations for update
  using (auth.uid() in (user_a, user_b)) with check (auth.uid() in (user_a, user_b));

drop policy if exists "dm_msg_select" on public.dm_messages;
create policy "dm_msg_select" on public.dm_messages for select
  using (exists (select 1 from public.dm_conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
drop policy if exists "dm_msg_insert" on public.dm_messages;
create policy "dm_msg_insert" on public.dm_messages for insert
  with check (sender_id = auth.uid() and exists (select 1 from public.dm_conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
drop policy if exists "dm_msg_update" on public.dm_messages;
create policy "dm_msg_update" on public.dm_messages for update
  using (exists (select 1 from public.dm_conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)))
  with check (exists (select 1 from public.dm_conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));


do $$ begin
  alter publication supabase_realtime add table public.dm_messages;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.dm_conversations;
exception when duplicate_object then null; end $$;

drop policy if exists "dm_conv_delete" on public.dm_conversations;
create policy "dm_conv_delete" on public.dm_conversations for delete
  using (auth.uid() in (user_a, user_b));

-- ---------- 暗号 / 找回 ----------
create table if not exists public.passphrases (
  user_id uuid primary key,
  hash text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.recover_attempts (
  user_id uuid primary key,
  fails int not null default 0,
  locked_until timestamptz
);
create table if not exists public.recover_global (
  id int primary key check (id = 1),
  fails int not null default 0,
  window_start timestamptz not null default now(),
  locked_until timestamptz
);
insert into public.recover_global(id) values (1) on conflict (id) do nothing;
create table if not exists public.recovery_log (
  id bigint generated always as identity primary key,
  event text not null,
  nickname text,
  created_at timestamptz not null default now()
);
create table if not exists public.recovery_codes (
  user_id uuid primary key,
  hash text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create or replace function public.has_passphrase()
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from public.passphrases where user_id = auth.uid());
$$;
grant execute on function public.has_passphrase() to anon, authenticated;

create or replace function public.set_passphrase(p text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'noauth'; end if;
  if char_length(trim(p)) < 4 or char_length(trim(p)) > 30 then return 'length'; end if;
  if exists (
    select 1 from public.passphrases
    where user_id <> auth.uid()
      and (hash = encode(digest(trim(p), 'sha256'), 'hex')
           or (hash like '$2%' and crypt(trim(p), hash) = hash))
  ) then
    return 'taken';
  end if;
  insert into public.passphrases(user_id, hash)
  values (auth.uid(), crypt(trim(p), gen_salt('bf', 10)))
  on conflict (user_id) do update set hash = excluded.hash;
  return 'ok';
end $$;

create or replace function public.admin_list_passphrases()
returns table(user_id uuid, nickname text, posts bigint, photos bigint, set_at timestamptz)
language sql security definer set search_path = public stable as $$
  select p.user_id,
    coalesce((select x.nickname from (
        select nickname, created_at from public.messages where user_id = p.user_id
        union all select nickname, created_at from public.photos where user_id = p.user_id
        union all select nickname, created_at from public.comments where user_id = p.user_id
      ) x order by x.created_at desc limit 1), '（没发过帖子）'),
    (select count(*) from public.messages m where m.user_id = p.user_id),
    (select count(*) from public.photos ph where ph.user_id = p.user_id),
    p.created_at
  from public.passphrases p
  where (auth.jwt()->'app_metadata'->>'role') = 'admin'
  order by p.created_at desc;
$$;

create or replace function public.admin_issue_recovery(target uuid)
returns text language plpgsql security definer set search_path = public as $$
declare code text; alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; i int;
begin
  if (auth.jwt()->'app_metadata'->>'role') <> 'admin' then return 'noadmin'; end if;
  if not exists (select 1 from public.passphrases where user_id = target) then return 'notfound'; end if;
  code := '';
  for i in 1..8 loop
    code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    if i = 4 then code := code || '-'; end if;
  end loop;
  insert into public.recovery_codes(user_id, hash, expires_at)
  values (target, crypt(code, gen_salt('bf', 10)), now() + interval '24 hours')
  on conflict (user_id) do update
    set hash = excluded.hash, expires_at = excluded.expires_at, created_at = now();
  insert into public.recovery_log(event, nickname)
  select '管理员发找回码', nickname from public.admin_list_passphrases() where user_id = target;
  return code;
end $$;

-- recover_identity：在已部署的加固版基础上，多认一次性找回码，其余不变
create or replace function public.recover_identity(p text)
returns text language plpgsql security definer set search_path = public as $$
declare old_id uuid; me uuid := auth.uid(); att record; g record; conv record; other uuid; dup uuid; via_code boolean := false;
begin
  if me is null then return 'noauth'; end if;
  if exists (select 1 from public.settings where key='recovery_frozen' and value='1')
     and (auth.jwt()->'app_metadata'->>'role') <> 'admin' then return 'frozen'; end if;
  select * into g from public.recover_global where id = 1 for update;
  if g.locked_until is not null and g.locked_until > now() then return 'locked'; end if;
  select * into att from public.recover_attempts where user_id = me;
  if att.locked_until is not null and att.locked_until > now() then return 'locked'; end if;

  select user_id into old_id from public.passphrases
  where hash = encode(digest(trim(p), 'sha256'), 'hex')
     or (hash like '$2%' and crypt(trim(p), hash) = hash)
  limit 1;

  if old_id is null then
    select user_id into old_id from public.recovery_codes
    where expires_at > now() and crypt(upper(trim(p)), hash) = hash
    limit 1;
    via_code := old_id is not null;
  end if;

  if old_id is null then
    insert into public.recover_attempts(user_id, fails, locked_until)
    values (me, 1, null)
    on conflict (user_id) do update set
      fails = public.recover_attempts.fails + 1,
      locked_until = case when public.recover_attempts.fails + 1 >= 5
        then now() + interval '30 minutes' else null end;
    update public.recover_global set
      fails = case when window_start < now() - interval '1 hour' then 1 else fails + 1 end,
      window_start = case when window_start < now() - interval '1 hour' then now() else window_start end,
      locked_until = case
        when window_start >= now() - interval '1 hour' and fails + 1 >= 20
        then now() + interval '30 minutes' else locked_until end
    where id = 1;
    insert into public.recovery_log(event) values ('找回失败');
    return 'wrong';
  end if;

  delete from public.recover_attempts where user_id = me;
  if via_code then delete from public.recovery_codes where user_id = old_id; end if;
  if old_id = me then
    if not via_code then
      update public.passphrases set hash = crypt(trim(p), gen_salt('bf', 10)) where user_id = me;
    end if;
    return 'ok';
  end if;

  update public.messages set user_id = me where user_id = old_id;
  update public.comments set user_id = me where user_id = old_id;
  update public.photos set user_id = me where user_id = old_id;
  update public.photo_comments set user_id = me where user_id = old_id;
  delete from public.message_likes where user_id = me
    and message_id in (select message_id from public.message_likes where user_id = old_id);
  update public.message_likes set user_id = me where user_id = old_id;
  update public.dm_messages set sender_id = me where sender_id = old_id;
  for conv in select * from public.dm_conversations where old_id in (user_a, user_b) loop
    other := case when conv.user_a = old_id then conv.user_b else conv.user_a end;
    if other = me then
      delete from public.dm_conversations where id = conv.id;
    else
      select id into dup from public.dm_conversations
        where id <> conv.id and me in (user_a, user_b) and other in (user_a, user_b);
      if dup is not null then
        update public.dm_messages set conversation_id = dup where conversation_id = conv.id;
        delete from public.dm_conversations where id = conv.id;
      else
        update public.dm_conversations set
          user_a = case when user_a = old_id then me else user_a end,
          user_b = case when user_b = old_id then me else user_b end
        where id = conv.id;
      end if;
    end if;
  end loop;
  delete from public.passphrases where user_id = me;
  update public.passphrases set user_id = me where user_id = old_id;
  if not via_code then
    update public.passphrases set hash = crypt(trim(p), gen_salt('bf', 10)) where user_id = me;
  end if;
  delete from public.unlocked_users where user_id = old_id;
  insert into public.recovery_log(event) values (case when via_code then '找回码找回成功' else '暗号找回成功' end);
  return 'ok';
end $$;

grant execute on function public.admin_list_passphrases() to anon, authenticated;
grant execute on function public.admin_issue_recovery(uuid) to anon, authenticated;
grant execute on function public.recover_identity(text) to anon, authenticated;

create or replace function public.admin_recovery_log()
returns table(event text, nickname text, created_at timestamptz)
language sql security definer set search_path = public stable as $$
  select event, nickname, created_at from public.recovery_log
  where (auth.jwt()->'app_metadata'->>'role') = 'admin'
  order by created_at desc limit 30;
$$;
create or replace function public.admin_revoke_passphrase(target uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if (auth.jwt()->'app_metadata'->>'role') <> 'admin' then return 'noadmin'; end if;
  delete from public.passphrases where user_id = target;
  delete from public.recovery_codes where user_id = target;
  insert into public.recovery_log(event) values ('管理员清除暗号');
  return 'ok';
end $$;
grant execute on function public.admin_recovery_log() to anon, authenticated;
grant execute on function public.admin_revoke_passphrase(uuid) to anon, authenticated;

-- ---------- 限流 / 存储用量 / 孤儿文件 ----------
create or replace function public.rate_limit_check()
returns trigger language plpgsql security definer set search_path=public as $$
declare n int;
begin
  if (auth.jwt()->'app_metadata'->>'role')='admin' then return new; end if;
  execute format('select count(*) from public.%I where user_id=$1 and created_at > now()-interval ''1 minute''', TG_TABLE_NAME)
    into n using new.user_id;
  if n >= 5 then raise exception 'rate_limited'; end if;
  return new;
end $$;
do $$
declare t text;
begin
  foreach t in array array['messages','comments','photo_comments','photos']
  loop
    execute format('drop trigger if exists rate_limit on public.%I', t);
    execute format('create trigger rate_limit before insert on public.%I for each row execute function public.rate_limit_check()', t);
  end loop;
end $$;

create or replace function public.storage_usage()
returns bigint language sql security definer set search_path=public,storage stable as $$
  select case when (auth.jwt()->'app_metadata'->>'role')='admin'
    then coalesce((select sum((metadata->>'size')::bigint) from storage.objects where bucket_id='photos'),0)
    else -1 end;
$$;
grant execute on function public.storage_usage() to anon, authenticated;

create or replace function public.orphan_files()
returns table(path text) language sql security definer set search_path=public,storage stable as $$
  select o.name from storage.objects o
  where o.bucket_id='photos'
    and (auth.jwt()->'app_metadata'->>'role')='admin'
    and not exists(select 1 from public.photos p where p.path=o.name);
$$;
grant execute on function public.orphan_files() to anon, authenticated;

-- ---------- RLS：启用 + 授权 ----------
do $$ declare t text; begin
  foreach t in array array['messages','comments','message_likes','content_reports',
    'visitor_profiles','photos','photo_comments','passcodes','unlocked_users',
    'unlock_attempts','settings','dm_conversations','dm_messages',
    'passphrases','recover_attempts','recover_global','recovery_log','recovery_codes']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
grant select, insert, update, delete on
  public.messages, public.comments, public.message_likes, public.content_reports,
  public.visitor_profiles, public.photos, public.photo_comments, public.passcodes,
  public.unlocked_users, public.unlock_attempts, public.settings,
  public.dm_conversations, public.dm_messages, public.passphrases, public.recover_attempts
  to anon, authenticated;
-- recover_global / recovery_log / recovery_codes 不授权，只走 security definer 函数

-- 基础表策略（按前端行为推断）
drop policy if exists "messages_select" on public.messages;
create policy "messages_select" on public.messages for select using (true);
drop policy if exists "messages_insert" on public.messages;
create policy "messages_insert" on public.messages for insert with check (user_id=auth.uid());
drop policy if exists "messages_update" on public.messages;
create policy "messages_update" on public.messages for update
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "messages_delete" on public.messages;
create policy "messages_delete" on public.messages for delete
  using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');

drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments for select using (true);
drop policy if exists "comments_insert" on public.comments;
create policy "comments_insert" on public.comments for insert with check (user_id=auth.uid());
drop policy if exists "comments_update" on public.comments;
create policy "comments_update" on public.comments for update
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "comments_delete" on public.comments;
create policy "comments_delete" on public.comments for delete
  using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');

drop policy if exists "likes_select" on public.message_likes;
create policy "likes_select" on public.message_likes for select using (true);
drop policy if exists "likes_insert" on public.message_likes;
create policy "likes_insert" on public.message_likes for insert with check (user_id=auth.uid());
drop policy if exists "likes_delete" on public.message_likes;
create policy "likes_delete" on public.message_likes for delete using (user_id=auth.uid());

drop policy if exists "reports_insert" on public.content_reports;
create policy "reports_insert" on public.content_reports for insert
  with check (reporter_user_id=auth.uid());
drop policy if exists "reports_admin" on public.content_reports;
create policy "reports_admin" on public.content_reports for all
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');

drop policy if exists "visitor_profiles_own" on public.visitor_profiles;
create policy "visitor_profiles_own" on public.visitor_profiles for all
  using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin')
  with check (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');

-- 照片墙策略（insert 放宽：管理员可直接 approved，与前端 isAdmin?'approved' 一致）
drop policy if exists "photos_select" on public.photos;
create policy "photos_select" on public.photos for select
  using (status='approved' or user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "photos_insert" on public.photos;
create policy "photos_insert" on public.photos for insert
  with check (user_id=auth.uid() and (status='pending'
    or (auth.jwt()->'app_metadata'->>'role')='admin'));
drop policy if exists "photos_admin_update" on public.photos;
create policy "photos_admin_update" on public.photos for update
  using ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "photos_delete" on public.photos;
create policy "photos_delete" on public.photos for delete
  using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');

drop policy if exists "photo_comments_select" on public.photo_comments;
create policy "photo_comments_select" on public.photo_comments for select using (true);
drop policy if exists "photo_comments_insert" on public.photo_comments;
create policy "photo_comments_insert" on public.photo_comments for insert with check (user_id=auth.uid());
drop policy if exists "photo_comments_delete" on public.photo_comments;
create policy "photo_comments_delete" on public.photo_comments for delete
  using (user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');

-- 口令/解锁/设置：仅管理员直读直写，访客走函数
drop policy if exists "passcodes_admin" on public.passcodes;
create policy "passcodes_admin" on public.passcodes for all
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "unlocked_admin" on public.unlocked_users;
create policy "unlocked_admin" on public.unlocked_users for all
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "attempts_admin" on public.unlock_attempts;
create policy "attempts_admin" on public.unlock_attempts for all
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "settings_select" on public.settings;
create policy "settings_select" on public.settings for select using (public.is_unlocked());
drop policy if exists "settings_admin" on public.settings;
create policy "settings_admin" on public.settings for all
  using ((auth.jwt()->'app_metadata'->>'role')='admin')
  with check ((auth.jwt()->'app_metadata'->>'role')='admin');
-- passphrases / recover_attempts：无直读策略，只走函数

-- 口令门 restrictive 策略（全部内容表）
do $$ declare t text; begin
  foreach t in array array['messages','comments','message_likes','photos',
    'content_reports','visitor_profiles','photo_comments',
    'dm_conversations','dm_messages']
  loop
    execute format('drop policy if exists "require_passcode" on public.%I', t);
    execute format('create policy "require_passcode" on public.%I as restrictive for all using (public.is_unlocked()) with check (public.is_unlocked())', t);
  end loop;
end $$;

-- ---------- Storage：photos 私有桶 ----------
insert into storage.buckets (id,name,public) values ('photos','photos',false)
  on conflict (id) do update set public=false;
drop policy if exists "photos_storage_select" on storage.objects;
create policy "photos_storage_select" on storage.objects for select
  using (bucket_id='photos' and (
    owner=auth.uid()
    or (auth.jwt()->'app_metadata'->>'role')='admin'
    or exists (select 1 from public.photos p where p.path=name and p.status='approved')
  ));
drop policy if exists "photos_storage_insert" on storage.objects;
create policy "photos_storage_insert" on storage.objects for insert
  with check (bucket_id='photos' and auth.role()='authenticated');
drop policy if exists "photos_storage_delete" on storage.objects;
create policy "photos_storage_delete" on storage.objects for delete
  using (bucket_id='photos' and ((auth.jwt()->'app_metadata'->>'role')='admin' or owner=auth.uid()));

-- ---------- Realtime ----------
do $$ declare t text; begin
  foreach t in array array['messages','comments','message_likes','photos',
    'photo_comments','content_reports','settings','dm_conversations','dm_messages']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; end;
  end loop;
end $$;
