-- Cookie Factory · server part 22 (version 72): closes the holes a round of cheat testing found.
-- Needs parts 1–21. Paste the whole file into the Supabase SQL editor and run it once (it can run again safely).
--
--   1. Saves: the server notes when an account save is flagged (changed outside the game or admin-used).
--      Flagged saves can't send leaderboard scores, gifts or club gains.
--   2. Gifts: you can only give what your last account save has (minus gifts sent since then).
--   3. Gift codes: 10 tries per device an hour, and a code counts once per account and at most 3 times per device.
--   4. Category boards: clicks, golden cookies and ascensions are limited by the spot's age from the start,
--      and the "fastest billion" time is checked against the server's own clock.
--   5. Leaving the leaderboard needs the account's sign-in when the spot belongs to an account.
--   6. Sign-in lock: wrong passwords lock a name only for the device that tried (8), or for everyone after 50.
--   7. Invites: an account can't invite itself from the same device.

-- 1. Saves ------------------------------------------------------------------------------------------
alter table public.kf_accounts add column if not exists save_bad boolean not null default false;

-- The account save as JSON (the game stores the sealed save text in base64). Null when it can't be read.
create or replace function public.kf_save_json(p_acc uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t text;
begin
  select save_data into t from kf_accounts where id = p_acc;
  if t is null then return null; end if;
  begin
    return convert_from(decode(t, 'base64'), 'UTF8')::jsonb;
  exception when others then return null;
  end;
end $$;

create or replace function public.kf_save_num(j jsonb, p text[]) returns double precision
language sql immutable set search_path = public as $$
  select case when (j #>> p) ~ '^[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?$' then least((j #>> p)::double precision, 1e300) else 0 end
$$;

-- True when the game itself marked the save: changed outside the game (tamp) or the admin panel was used (adm).
create or replace function public.kf_save_flagged(j jsonb) returns boolean
language sql immutable set search_path = public as $$
  select j is not null and (coalesce(j->>'tamp', '0') not in ('0', 'false', '') or coalesce(j->>'adm', '0') not in ('0', 'false', ''))
$$;

-- Club gain only from saves that weren't flagged, and never more than the save's own cookie total.
create or replace function public.acc_save(p_token text, p_data text, p_baked double precision)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare a uuid := acc_from_token(p_token); t timestamptz; old_b double precision; old_t timestamptz; hw double precision;
        b double precision; d double precision := 0; hrs double precision; c uuid; j jsonb; bad boolean;
begin
  if p_data is null or octet_length(p_data) < 20 then raise exception 'empty save'; end if;
  if octet_length(p_data) > 1000000 then raise exception 'save too big'; end if;
  b := coalesce(p_baked, 0);
  if b = 'NaN'::double precision or b < 0 then b := 0; end if;
  b := least(b, 9.9e299);
  begin j := convert_from(decode(p_data, 'base64'), 'UTF8')::jsonb; exception when others then j := null; end;
  bad := j is null or kf_save_flagged(j);
  if bad then b := 0; else b := least(b, kf_save_num(j, '{all}')); end if;
  select save_baked, save_at, club_hw into old_b, old_t, hw from kf_accounts where id = a;
  if old_t is not null and old_t >= now() - interval '15 seconds' then
    return json_build_object('saved', false, 'save_at', old_t);
  end if;
  if old_t is null then
    hw := b;
  else
    hw := coalesce(hw, old_b);
    if b > hw then
      hrs := least(extract(epoch from (now() - old_t)) / 3600.0, 1);
      d := least(b, greatest(hw, 1e8) * power(10::double precision, 12 * hrs)) - hw;
      hw := hw + d;
    end if;
  end if;
  update kf_accounts set save_data = p_data, save_at = now(), save_baked = b, club_hw = hw, save_bad = bad where id = a returning save_at into t;
  select club into c from kf_club_members where account = a;
  if c is not null and d > 0 then
    insert into kf_club_week (week, account, club, gain) values (lb_week(now()), a, c, d)
    on conflict (week, account, club) do update set gain = kf_club_week.gain + excluded.gain, updated_at = now();
    if kf_weekend() then
      perform kf_war_pair();
      update kf_wars set a_gain = a_gain + d where wk = lb_week(now()) and club_a = c and not closed;
      update kf_wars set b_gain = b_gain + d where wk = lb_week(now()) and club_b = c and not closed;
    end if;
  end if;
  return json_build_object('saved', true, 'save_at', t);
end $$;

-- Mark the saves that are already stored.
do $$
declare r record;
begin
  for r in select id from kf_accounts where save_data is not null loop
    update kf_accounts set save_bad = kf_save_flagged(kf_save_json(r.id)) where id = r.id;
  end loop;
end $$;

-- The leaderboard refuses spots whose account save is flagged (the rest is part 19's submit_score).
create or replace function public.submit_score(p_id uuid, p_name text, p_score double precision, p_token text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare
  old_score double precision;
  old_time  timestamptz;
  old_name  text;
  hrs       double precision;
  new_score double precision;
  per       text;
  acc       uuid;
  cur       uuid;
  born      timestamptz;
  c         double precision;
begin
  if not kf_feat('lb') then return; end if;
  select id, username into acc, p_name from kf_accounts where lb_id = p_id;
  if acc is null and coalesce(p_token, '') <> '' then
    acc := acc_from_token(p_token);
    select lb_id, username into cur, p_name from kf_accounts where id = acc;
    if cur is not null and cur <> p_id then raise exception 'account has another spot'; end if;
    update kf_accounts set lb_id = p_id where id = acc and lb_id is null;
  end if;
  if acc is null then raise exception 'account needed'; end if;
  if (select save_bad from kf_accounts where id = acc) then raise exception 'save not allowed'; end if;
  if p_score is null or p_score = 'NaN'::double precision or p_score < 0 or p_score >= 1e300 then raise exception 'invalid score'; end if;
  if exists (select 1 from lb_banned where id = p_id) then raise exception 'banned'; end if;
  select score, updated_at, name, created_at into old_score, old_time, old_name, born from leaderboard where id = p_id;
  if (old_name is null or lower(old_name) <> lower(p_name))
     and exists (select 1 from leaderboard where lower(name) = lower(p_name) and id <> p_id) then
    raise exception 'name taken';
  end if;
  perform lb_close_periods();
  c := least(p_score, power(10::double precision, least(300, 9 + 1.5 * coalesce(extract(epoch from (now() - born)) / 3600.0, 0))));
  if old_time is null then
    insert into leaderboard (id, name, score, updated_at) values (p_id, p_name, c, now());
    new_score := c;
    old_score := c;
  else
    if old_time > now() - interval '20 seconds' then return; end if;
    hrs := extract(epoch from (now() - old_time)) / 3600.0;
    c := least(c, greatest(old_score, 1e8) * power(10::double precision, least(12 * hrs, 12)));
    update leaderboard set name = p_name, score = greatest(score, c), updated_at = now() where id = p_id
      returning score into new_score;
  end if;

  foreach per in array array[lb_week(now()), lb_month(now())] loop
    insert into lb_period (period, id, name, base, gain, updated_at)
    values (per, p_id, p_name, old_score, greatest(0, new_score - old_score), now())
    on conflict (period, id) do update
      set name = excluded.name,
          gain = greatest(lb_period.gain, new_score - lb_period.base),
          updated_at = now();
  end loop;
end $$;

-- 2. Gifts ------------------------------------------------------------------------------------------
-- The sender needs the gems or star crumbs in their last account save (minus gifts sent since that save).
-- One gift at a time per sender and receiver, so two quick gifts can't both slip past the daily limits.
create or replace function public.gift_send(p_token text, p_to text, p_kind text, p_amount int, p_note text default '')
returns json language plpgsql security definer set search_path = public, extensions as $$
declare a uuid := acc_from_token(p_token); to_id uuid; me record; lim json; day timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
        j jsonb; have double precision; sent double precision;
begin
  if not kf_feat('gifts') then raise exception 'gifts are off'; end if;
  if kf_muted(a) then raise exception 'muted'; end if;
  if p_kind not in ('gems', 'stars') then raise exception 'invalid gift'; end if;
  if p_amount is null or p_amount < 1 then raise exception 'invalid amount'; end if;
  select username, created_at, coalesce(club_hw, 0) as hw, save_at, save_bad into me from kf_accounts where id = a;
  if me.created_at > now() - interval '24 hours' then raise exception 'account too new'; end if;
  if me.hw < 1e6 then raise exception 'play more first'; end if;
  if not kf_text_ok(p_note) then raise exception 'blocked word'; end if;
  select id into to_id from kf_accounts where lower(username) = lower(btrim(coalesce(p_to, '')));
  if to_id is null then perform pg_sleep(0.5); raise exception 'player not found'; end if;
  if to_id = a then raise exception 'cannot gift yourself'; end if;
  perform pg_advisory_xact_lock(hashtext('kf_gift_from:' || a::text));
  perform pg_advisory_xact_lock(hashtext('kf_gift_to:' || to_id::text));
  if me.save_bad then raise exception 'save not allowed'; end if;
  j := kf_save_json(a);
  if j is null then raise exception 'save your game first'; end if;
  have := case when p_kind = 'gems' then kf_save_num(j, '{w,mat,gem}') else kf_save_num(j, '{w,star,n}') end;
  sent := coalesce((select sum(amount) from kf_gifts where from_acc = a and kind = p_kind and created_at >= me.save_at), 0);
  if have - sent < p_amount then raise exception 'not enough in your saved game'; end if;
  lim := gift_limits(p_token);
  if (lim->>'gifts_left')::int < 1 then raise exception 'daily gift limit reached'; end if;
  if p_kind = 'gems'  and p_amount > (lim->>'gems_left')::int  then raise exception 'daily gem limit reached'; end if;
  if p_kind = 'stars' and p_amount > (lim->>'stars_left')::int then raise exception 'daily star limit reached'; end if;
  if p_kind = 'gems' and p_amount + coalesce((select sum(amount) from kf_gifts where to_acc = to_id and kind = 'gems' and created_at >= day), 0) > 60 then raise exception 'receiver limit reached'; end if;
  if p_kind = 'stars' and p_amount + coalesce((select sum(amount) from kf_gifts where to_acc = to_id and kind = 'stars' and created_at >= day), 0) > 6 then raise exception 'receiver limit reached'; end if;
  perform kf_rate_hit('gift', 20, interval '1 hour');
  insert into kf_gifts (from_acc, from_name, to_acc, kind, amount, note) values (a, me.username, to_id, p_kind, p_amount, left(btrim(coalesce(p_note, '')), 60));
  return gift_limits(p_token);
end $$;

-- 3. Gift codes -------------------------------------------------------------------------------------
alter table public.kf_code_uses add column if not exists ip text;
alter table public.kf_code_uses add column if not exists acc uuid references public.kf_accounts(id) on delete set null;
create index if not exists kf_code_uses_ip on public.kf_code_uses (code, ip);
create index if not exists kf_code_uses_acc on public.kf_code_uses (acc);

drop function if exists public.redeem_code(uuid, text);
create or replace function public.redeem_code(p_id uuid, p_code text, p_token text default null)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare c text; r record; k text := kf_ip(); v_acc uuid;
begin
  perform kf_rate_hit('redeem', 10, interval '1 hour');   -- also slows down guessing codes
  if coalesce(p_token, '') <> '' then v_acc := acc_from_token(p_token); end if;
  c := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  select * into r from kf_codes where code = c;
  -- returned, not raised, so the try is still counted (an error would undo the counter too)
  if not found then perform pg_sleep(0.5); return json_build_object('error', 'unknown code'); end if;
  if r.expires_at is not null and r.expires_at < now() then raise exception 'code expired'; end if;
  perform pg_advisory_xact_lock(hashtext('kf_code:' || c));
  if exists (select 1 from kf_code_uses u where u.code = c and (u.player = p_id or (v_acc is not null and u.acc = v_acc))) then raise exception 'already used'; end if;
  if k is not null and (select count(*) from kf_code_uses u where u.code = c and u.ip = k) >= 3 then raise exception 'already used'; end if;
  update kf_codes set uses = uses + 1 where code = c and (max_uses is null or uses < max_uses);
  if not found then raise exception 'code used up'; end if;
  insert into kf_code_uses (code, player, ip, acc) values (c, p_id, k, v_acc);
  return json_build_object('label', r.label, 'gems', r.gems, 'stars', r.stars, 'minutes', r.minutes);
end $$;

-- 4. Category boards --------------------------------------------------------------------------------
-- run_at: when the server saw the current run start (the ascension count went up).
alter table public.lb_stats add column if not exists run_at timestamptz;

create or replace function public.submit_stats(p_id uuid, p_clicks double precision, p_gold double precision, p_asc double precision, p_fast int default null)
returns json language plpgsql security definer set search_path = public as $$
declare o lb_stats%rowtype; secs double precision; age double precision; c double precision; g double precision; a double precision; f int; wk text := kf_week_key();
begin
  select greatest(1, extract(epoch from (now() - created_at))) into age from leaderboard where id = p_id;
  if age is null then raise exception 'not on the leaderboard'; end if;
  if exists (select 1 from lb_banned where id = p_id) then raise exception 'banned'; end if;
  c := case when p_clicks is null or p_clicks = 'NaN'::double precision then 0 else greatest(0, least(p_clicks, 1e15)) end;
  g := case when p_gold is null or p_gold = 'NaN'::double precision then 0 else greatest(0, least(p_gold, 1e12)) end;
  a := case when p_asc is null or p_asc = 'NaN'::double precision then 0 else greatest(0, least(p_asc, 1e9)) end;
  -- v22: never more than the spot's age allows, also for the first numbers
  c := least(c, 500 + 20 * age);
  g := least(g, 5 + age / 3);
  a := least(a, 1 + age / 60);
  select * into o from lb_stats where id = p_id for update;
  if not found then
    insert into lb_stats (id, clicks, gold, ascs) values (p_id, c, g, floor(a)) returning * into o;
  else
    secs := greatest(1, extract(epoch from (now() - o.updated_at)));
    update lb_stats set
      clicks = greatest(o.clicks, least(c, o.clicks + 20 * secs + 200)),
      gold   = greatest(o.gold,   least(g, o.gold + secs / 3 + 5)),
      ascs   = greatest(o.ascs,   floor(least(a, o.ascs + secs / 60 + 1))),
      run_at = case when floor(least(a, o.ascs + secs / 60 + 1)) > o.ascs then now() else o.run_at end,
      updated_at = now()
    where id = p_id returning * into o;
  end if;
  -- v22: a fastest-billion time only counts in a run the server saw start, once per run, and never
  -- shorter than the time the server measured (minus 5 minutes for the minute-by-minute sending)
  f := case when p_fast between 1 and 7 * 86400 then greatest(10, p_fast) end;
  if f is not null and o.run_at is not null and (o.fast_at is null or o.fast_at < o.run_at) then
    f := greatest(f, floor(extract(epoch from (now() - o.run_at)) - 300)::int);
    if f <= 7 * 86400 and (o.fast_wk is distinct from wk or o.fast is null or f < o.fast) then
      update lb_stats set fast = f, fast_wk = wk, fast_at = now() where id = p_id returning * into o;
    end if;
  end if;
  return json_build_object('clicks', o.clicks, 'gold', o.gold, 'asc', o.ascs, 'fast', case when o.fast_wk = wk then o.fast end);
end $$;

-- 5. Leaving the leaderboard ------------------------------------------------------------------------
drop function if exists public.leave_leaderboard(uuid);
create or replace function public.leave_leaderboard(p_id uuid, p_token text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare owner uuid;
begin
  select id into owner from kf_accounts where lb_id = p_id;
  if owner is not null then
    if coalesce(p_token, '') = '' or acc_from_token(p_token) <> owner then raise exception 'account needed'; end if;
    update kf_accounts set lb_id = null where id = owner;
  end if;
  delete from leaderboard where id = p_id;
  delete from lb_period where id = p_id;
end $$;

-- 6. Sign-in lock -----------------------------------------------------------------------------------
-- 8 wrong tries lock a name for the device that tried them; 50 from anywhere lock it for everyone (15 minutes).
alter table public.kf_login_fails add column if not exists ip text;

create or replace function public.acc_login(p_user text, p_pass text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r record; u text := lower(btrim(coalesce(p_user, ''))); k text := kf_ip(); b record;
begin
  delete from kf_login_fails where at < now() - interval '15 minutes';
  if (select count(*) from kf_login_fails where username = u and ip is not distinct from k) >= 8
     or (select count(*) from kf_login_fails where username = u) >= 50
     or (k is not null and (select count(*) from kf_rate where kind = 'login_fail' and key = k and at > now() - interval '15 minutes') >= 20) then
    return json_build_object('error', 'too many tries');
  end if;
  select * into r from kf_accounts where lower(username) = u;
  if not found then
    select a.* into r from kf_name_hist h join kf_accounts a on a.id = h.account
      where lower(h.name) = u and h.changed_at > now() - interval '90 days' order by h.changed_at desc limit 1;
  end if;
  if r.id is null or r.pass_hash <> crypt(coalesce(p_pass, ''), r.pass_hash) then
    insert into kf_login_fails (username, ip) values (u, k);
    if k is not null then insert into kf_rate (kind, key) values ('login_fail', k); end if;
    perform pg_sleep(1);
    return json_build_object('error', 'wrong username or password');
  end if;
  delete from kf_login_fails where username = u and ip is not distinct from k;
  select * into b from kf_bans where account = r.id;
  if found then
    if b.until is null or b.until > now() then
      return json_build_object('error', 'banned', 'until', b.until, 'reason', b.reason, 'username', r.username, 'appeal', kf_appeal_info(r.id));
    end if;
    perform kf_unban(r.id);
  end if;
  return json_build_object('token', acc_new_session(r.id), 'username', r.username,
    'has_save', r.save_data is not null, 'save_at', r.save_at, 'save_baked', r.save_baked);
end $$;

-- 7. Invites ----------------------------------------------------------------------------------------
create or replace function public.ref_claim(p_token text, p_ref text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare me uuid := acc_from_token(p_token); inv uuid; made timestamptz; k text := kf_ip();
begin
  select created_at into made from kf_accounts where id = me;
  if made < now() - interval '1 day' then return json_build_object('ok', false, 'why', 'too late'); end if;
  select id into inv from kf_accounts where lower(username) = lower(btrim(coalesce(p_ref, '')));
  if inv is null or inv = me then return json_build_object('ok', false, 'why', 'unknown'); end if;
  -- v22: not from a device the inviter is signed in on
  if k is not null and exists (select 1 from kf_sessions where account = inv and ip = k) then
    return json_build_object('ok', false, 'why', 'same device');
  end if;
  insert into kf_referrals (invitee, inviter) values (me, inv) on conflict do nothing;
  return json_build_object('ok', true);
end $$;

insert into public.kf_schema (part, name) values (22, 'safety-v22') on conflict (part) do update set applied_at = now();

-- 8. Who may call what ------------------------------------------------------------------------------
revoke all on function public.kf_save_json(uuid) from public, anon, authenticated;
revoke all on function public.kf_save_num(jsonb, text[]) from public, anon, authenticated;
revoke all on function public.kf_save_flagged(jsonb) from public, anon, authenticated;
revoke all on function public.redeem_code(uuid, text, text) from public;
revoke all on function public.leave_leaderboard(uuid, text) from public;
grant execute on function public.redeem_code(uuid, text, text) to anon;
grant execute on function public.leave_leaderboard(uuid, text) to anon;
grant execute on function public.acc_save(text, text, double precision) to anon;
grant execute on function public.submit_score(uuid, text, double precision, text) to anon;
grant execute on function public.gift_send(text, text, text, int, text) to anon;
grant execute on function public.submit_stats(uuid, double precision, double precision, double precision, int) to anon;
grant execute on function public.acc_login(text, text) to anon;
grant execute on function public.ref_claim(text, text) to anon;
