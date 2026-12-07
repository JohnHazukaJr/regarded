-- Regarded schema: profiles, references, profile views.
--
-- Access model
--   * Clients never read or write tables more broadly than the grants below
--     allow, and RLS limits rows to the signed-in owner.
--   * A reference only becomes verified through submit_reference(), which
--     needs the response token. The token is emailed to the referee and is
--     never readable by the owner (no column grant), so owners can't verify
--     their own references.
--   * Public pages read through get_public_profile(), which never returns
--     referee emails or tokens.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.relationship as enum ('manager', 'coworker', 'direct_report', 'client');
create type public.reference_status as enum ('pending', 'verified');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9-]{3,30}$'),
  name text not null check (char_length(name) between 1 and 100),
  headline text not null default '' check (char_length(headline) <= 80),
  location text not null default '' check (char_length(location) <= 60),
  created_at timestamptz not null default now()
);

create table public.job_references (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  referee_name text not null check (char_length(referee_name) between 1 and 100),
  referee_email text not null check (referee_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  relationship public.relationship not null,
  company text not null check (char_length(company) between 1 and 100),
  note text not null default '' check (char_length(note) <= 500),
  status public.reference_status not null default 'pending',
  body text check (body is null or char_length(body) between 80 and 3000),
  requested_at timestamptz not null default now(),
  responded_at timestamptz,
  last_emailed_at timestamptz,
  response_token uuid not null unique default gen_random_uuid(),
  check ((status = 'verified') = (body is not null and responded_at is not null))
);

create index job_references_owner_id_idx on public.job_references (owner_id);

create table public.profile_views (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create index profile_views_profile_id_viewed_at_idx on public.profile_views (profile_id, viewed_at);

-- ---------------------------------------------------------------------------
-- Privileges (Supabase grants everything to anon/authenticated by default)
-- ---------------------------------------------------------------------------

revoke all on public.profiles, public.job_references, public.profile_views from anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant update (username, name, headline, location) on public.profiles to authenticated;

grant select (
  id, owner_id, referee_name, referee_email, relationship, company, note,
  status, body, requested_at, responded_at, last_emailed_at
) on public.job_references to authenticated;
grant insert (referee_name, referee_email, relationship, company, note)
  on public.job_references to authenticated;
grant delete on public.job_references to authenticated;

-- profile_views: no direct access at all, only through the functions below.

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.job_references enable row level security;
alter table public.profile_views enable row level security;

create policy "Profiles are public"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Owners read their references"
  on public.job_references for select
  to authenticated
  using (owner_id = (select auth.uid()));

create policy "Owners request references"
  on public.job_references for insert
  to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Owners delete their references"
  on public.job_references for delete
  to authenticated
  using (owner_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- New users get a profile automatically
-- ---------------------------------------------------------------------------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  display_name text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1));
  base text := left(regexp_replace(lower(display_name), '[^a-z0-9]', '', 'g'), 24);
  candidate text;
  n int := 1;
begin
  if char_length(base) < 3 then
    base := 'user' || base;
  end if;

  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    n := n + 1;
    candidate := base || n;
  end loop;

  insert into public.profiles (id, username, name)
  values (new.id, candidate, left(display_name, 100));

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Functions called from the app
-- ---------------------------------------------------------------------------

-- Public profile page. Returns null when the username doesn't exist.
create function public.get_public_profile(p_username text)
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
    'references', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'referee_name', r.referee_name,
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

-- Counts a public profile view, unless the owner is looking at their own page.
create function public.record_view(p_username text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.profile_views (profile_id)
  select id from public.profiles
  where username = lower(p_username)
    and id is distinct from auth.uid();
$$;

-- Views for the signed-in user: last 30 days, the 30 before that, and the
-- last 30 days split into ten 3-day buckets (oldest first).
create function public.profile_view_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with mine as (
    select now() - viewed_at as age
    from public.profile_views
    where profile_id = auth.uid() and viewed_at > now() - interval '60 days'
  )
  select jsonb_build_object(
    'last_30', (select count(*) from mine where age < interval '30 days'),
    'prior_30', (select count(*) from mine where age >= interval '30 days'),
    'buckets', (
      select jsonb_agg(
        (select count(*) from mine
         where age >= (9 - i) * interval '3 days' and age < (10 - i) * interval '3 days')
        order by i)
      from generate_series(0, 9) as i
    )
  );
$$;

-- What the referee sees before writing. Returns null for an unknown token.
create function public.get_request(p_token uuid)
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
    'note', r.note,
    'status', r.status,
    'responded_at', r.responded_at
  )
  from public.job_references r
  join public.profiles p on p.id = r.owner_id
  where r.response_token = p_token;
$$;

-- The only way a reference becomes verified.
create function public.submit_reference(p_token uuid, p_name text, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.job_references
  set status = 'verified',
      referee_name = trim(p_name),
      body = trim(p_body),
      responded_at = now()
  where response_token = p_token
    and status = 'pending';

  if not found then
    raise exception 'This request has already been answered or no longer exists.'
      using errcode = 'P0002';
  end if;
end;
$$;

-- Deletes the signed-in user. Profile, references and views cascade.
create function public.delete_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function public.get_public_profile(text) to anon, authenticated;
grant execute on function public.record_view(text) to anon, authenticated;
grant execute on function public.get_request(uuid) to anon, authenticated;
grant execute on function public.submit_reference(uuid, text, text) to anon, authenticated;
grant execute on function public.profile_view_stats() to authenticated;
grant execute on function public.delete_account() to authenticated;
