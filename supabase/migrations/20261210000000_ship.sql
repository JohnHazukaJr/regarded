-- Ship fixes: request links, self-verification guards, demo sandboxes.
--
-- What changes
--   * Owners can fetch the link for a pending request (get_request_link) so they
--     can send it themselves if the email doesn't arrive. Because of that, the
--     database now refuses the ways an owner could verify their own reference:
--     requesting from their own email address, or submitting through their own
--     link while signed in.
--   * Public pages show the domain of the address each reference came from.
--   * Profiles are no longer readable in bulk by anyone with the anon key.
--   * "Try the demo" signs visitors in anonymously. Each one gets a private
--     sandbox profile with sample references, flagged is_demo, which they can
--     verify themselves and which is deleted after three days.

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

alter table public.profiles add column is_demo boolean not null default false;

-- Public pages use get_public_profile(); nobody needs to list profiles.
revoke select on public.profiles from anon;
drop policy "Profiles are public" on public.profiles;

create policy "Users read their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Request guards
-- ---------------------------------------------------------------------------

-- One open request per person at a time.
create unique index job_references_one_pending_per_email
  on public.job_references (owner_id, lower(referee_email))
  where status = 'pending';

create function public.check_new_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_email text := (select email from auth.users where id = new.owner_id);
begin
  if owner_email is not null and lower(new.referee_email) = lower(owner_email) then
    raise exception 'You can''t request a reference from your own email address.'
      using errcode = 'P0001', hint = 'own_email';
  end if;

  if (select count(*) from public.job_references
      where owner_id = new.owner_id and requested_at > now() - interval '1 day') >= 25 then
    raise exception 'That''s a lot of requests for one day. Try again tomorrow.'
      using errcode = 'P0001', hint = 'rate_limit';
  end if;

  return new;
end;
$$;

create trigger job_references_check_new_request
  before insert on public.job_references
  for each row execute function public.check_new_request();

-- ---------------------------------------------------------------------------
-- New users
-- ---------------------------------------------------------------------------

-- Demo visitors get a sandbox: a sample person with three verified references,
-- one request still waiting (so they can play the referee) and some views.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  demo boolean := coalesce(new.is_anonymous, false);
  display_name text := case
    when demo then 'Jordan Reyes'
    else coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1), 'New user')
  end;
  base text := case
    when demo then 'demo-' || substr(md5(new.id::text), 1, 6)
    else left(regexp_replace(lower(display_name), '[^a-z0-9]', '', 'g'), 24)
  end;
  candidate text;
  n int := 1;
begin
  if char_length(base) < 3 then
    base := 'user' || base;
  end if;
  candidate := base;

  -- Two people signing up with the same name at the same moment can both see
  -- a username as free, so retry on a collision instead of failing the signup.
  loop
    begin
      insert into public.profiles (id, username, name, headline, location, is_demo)
      values (
        new.id, candidate, left(display_name, 100),
        case when demo then 'Warehouse and logistics coordinator' else '' end,
        case when demo then 'Lubbock, TX' else '' end,
        demo
      );
      exit;
    exception when unique_violation then
      if n > 50 then raise; end if;
      n := n + 1;
      candidate := left(base, 26) || n;
    end;
  end loop;

  if demo then
    insert into public.job_references
      (owner_id, referee_name, referee_email, relationship, company, status, body, requested_at, responded_at)
    values
      (new.id, 'Dana Whitfield', 'dana.whitfield@brightline.example', 'manager', 'Brightline Logistics', 'verified',
       'Jordan ran our dispatch scheduling for two years and was the person everyone went to when a route fell apart. Reliable, calm under pressure, and good at explaining problems to people outside the team. When we moved to a new routing system, Jordan trained the night shift without being asked. I would hire Jordan again without hesitation.',
       now() - interval '187 days', now() - interval '184 days'),
      (new.id, 'Marcus Lee', 'marcus.lee@brightline.example', 'coworker', 'Brightline Logistics', 'verified',
       'I sat next to Jordan for most of last year. Jordan picked up our routing software faster than anyone on the team and ended up writing the training notes the rest of us still use. Easy to work with on a bad day, which is when it counts.',
       now() - interval '187 days', now() - interval '178 days'),
      (new.id, 'Rosa Delgado', 'rosa.delgado@ttu.example', 'manager', 'Campus Recreation Center', 'verified',
       'Jordan worked the front desk and equipment room for three semesters while in school. Always on time, handled membership disputes politely, and kept the equipment checkout log accurate enough that our yearly audit took an afternoon instead of a week.',
       now() - interval '420 days', now() - interval '412 days');

    insert into public.job_references
      (owner_id, referee_name, referee_email, relationship, company, note, requested_at)
    values
      (new.id, 'Priya Natarajan', 'priya.n@westsidefreight.example', 'manager', 'Westside Freight',
       'I''m applying for shift lead roles. Anything about the inventory changeover would help.',
       now() - interval '8 days');

    insert into public.profile_views (profile_id, viewed_at)
    select new.id, now() - (power(random(), 1.6) * interval '60 days')
    from generate_series(1, 48);
  end if;

  return new;
end;
$$;

-- Anonymous demo users are cleaned up after a few days.
create function public.purge_demo_users()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where is_anonymous and created_at < now() - interval '3 days';
$$;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('purge-demo-users', '17 4 * * *', 'select public.purge_demo_users()');
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- App functions
-- ---------------------------------------------------------------------------

-- The link for one of the signed-in user's pending requests.
create function public.get_request_link(p_reference_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select response_token
  from public.job_references
  where id = p_reference_id
    and owner_id = auth.uid()
    and status = 'pending';
$$;

-- Adds is_demo and each reference's email domain.
create or replace function public.get_public_profile(p_username text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'username', p.username,
    'name', p.name,
    'headline', p.headline,
    'location', p.location,
    'is_demo', p.is_demo,
    'references', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'referee_name', r.referee_name,
        'referee_domain', lower(split_part(r.referee_email, '@', 2)),
        'relationship', r.relationship,
        'company', r.company,
        'body', r.body,
        'responded_at', r.responded_at
      ) order by r.responded_at desc)
      from public.job_references r
      where r.owner_id = p.id and r.status = 'verified'
    ), '[]'::jsonb)
  )
  from public.profiles p
  where p.username = lower(p_username);
$$;

-- Skips the owner, and counts at most one view per profile every ten seconds
-- so a refresh loop can't inflate the number.
create or replace function public.record_view(p_username text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.profile_views (profile_id)
  select p.id from public.profiles p
  where p.username = lower(p_username)
    and p.id is distinct from auth.uid()
    and not exists (
      select 1 from public.profile_views v
      where v.profile_id = p.id and v.viewed_at > now() - interval '10 seconds'
    );
$$;

-- Once answered, the link only says so; the owner's note isn't shown again.
create or replace function public.get_request(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'owner_name', p.name,
    'referee_name', r.referee_name,
    'relationship', r.relationship,
    'company', r.company,
    'note', case when r.status = 'pending' then r.note else '' end,
    'status', r.status,
    'responded_at', r.responded_at,
    'is_demo', p.is_demo
  )
  from public.job_references r
  join public.profiles p on p.id = r.owner_id
  where r.response_token = p_token;
$$;

-- The referee's name comes from the request and can't be changed here, and an
-- owner can't answer their own request (except in a demo sandbox, where
-- playing the referee is the point).
drop function public.submit_reference(uuid, text, text);

create function public.submit_reference(p_token uuid, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  ref record;
  clean text := trim(coalesce(p_body, ''));
begin
  select r.id, r.owner_id, r.status, p.is_demo into ref
  from public.job_references r
  join public.profiles p on p.id = r.owner_id
  where r.response_token = p_token
  for update of r;

  if not found or ref.status <> 'pending' then
    raise exception 'This request has already been answered or no longer exists.'
      using errcode = 'P0002';
  end if;

  if ref.owner_id = auth.uid() and not ref.is_demo then
    raise exception 'You can''t write a reference for yourself. Send this link to the person you asked.'
      using errcode = 'P0001';
  end if;

  if char_length(clean) < 80 or char_length(clean) > 3000 then
    raise exception 'A reference needs between 80 and 3,000 characters.'
      using errcode = 'P0001';
  end if;

  update public.job_references
  set status = 'verified', body = clean, responded_at = now()
  where id = ref.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Privileges
-- ---------------------------------------------------------------------------

revoke execute on function public.check_new_request() from public, anon, authenticated;
revoke execute on function public.purge_demo_users() from public, anon, authenticated;
revoke execute on function public.get_request_link(uuid) from public, anon;
revoke execute on function public.submit_reference(uuid, text) from public;

grant execute on function public.get_request_link(uuid) to authenticated;
grant execute on function public.submit_reference(uuid, text) to anon, authenticated;
