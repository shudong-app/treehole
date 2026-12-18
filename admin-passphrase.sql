-- 树洞管理员暗号管理（2026-12-18 备好，尚未部署）
-- 解决：有人暗号忘了时，管理员此前只能进数据库手动处理。
-- 做法：维护页列出已设暗号的人（最近昵称+帖子数+设置日期，看不到暗号原文），
--       管理员点「发找回码」生成一次性找回码（24小时有效、用后作废），
--       把码告诉对方，对方在「我的-找回身份」里输这个码即可找回，
--       回来后在「我的」里重设自己的暗号。找回码只存慢哈希，管理员也只见一次。

create table if not exists public.recovery_log (
  id bigint generated always as identity primary key,
  event text not null,
  nickname text,
  created_at timestamptz not null default now()
);
alter table public.recovery_log enable row level security;
create table if not exists public.recovery_codes (
  user_id uuid primary key,
  hash text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.recovery_codes enable row level security;
-- 不给 anon/authenticated 直接读写，只走下面的 security definer 函数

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
