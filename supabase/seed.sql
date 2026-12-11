-- Demo data for the shared demo account (regarded-demo@mailinator.com).
-- Sign that account up through the app first, then run this in the SQL editor.
-- Safe to re-run: it replaces the demo account's references and views.

do $$
declare
  demo uuid := (select id from auth.users where email = 'regarded-demo@mailinator.com');
begin
  if demo is null then
    raise notice 'No demo account yet. Sign up regarded-demo@mailinator.com in the app, then run this again.';
    return;
  end if;

  update public.profiles
  set name = 'Alex Morgan',
      username = 'alexmorgan',
      headline = 'Dispatch and operations',
      location = 'Lubbock, TX'
  where id = demo;

  delete from public.job_references where owner_id = demo;

  insert into public.job_references
    (owner_id, referee_name, referee_email, relationship, company, status, body, requested_at, responded_at)
  values
    (demo, 'Dana Whitfield', 'dana.whitfield@mailinator.com', 'manager', 'Brightline Logistics', 'verified',
     'Alex ran our dispatch scheduling for two years and was the person everyone went to when a route fell apart. Reliable, calm under pressure, and good at explaining problems to people outside the team. When we moved to a new routing system, Alex trained the night shift without being asked. I would hire Alex again without hesitation.',
     now() - interval '187 days', now() - interval '184 days'),
    (demo, 'Marcus Lee', 'marcus.lee@mailinator.com', 'coworker', 'Brightline Logistics', 'verified',
     'I sat next to Alex for most of 2025. Alex picked up our routing software faster than anyone on the team and ended up writing the training notes the rest of us still use. Easy to work with on a bad day, which is when it counts.',
     now() - interval '187 days', now() - interval '178 days'),
    (demo, 'Rosa Delgado', 'rosa.delgado@mailinator.com', 'manager', 'Campus Recreation Center', 'verified',
     'Alex worked the front desk and equipment room for three semesters while in school. Always on time, handled membership disputes politely, and kept the equipment checkout log accurate enough that our yearly audit took an afternoon instead of a week.',
     now() - interval '420 days', now() - interval '412 days');

  insert into public.job_references
    (owner_id, referee_name, referee_email, relationship, company, requested_at)
  values
    (demo, 'Priya Natarajan', 'priya.n@mailinator.com', 'manager', 'Westside Freight', now() - interval '8 days');

  delete from public.profile_views where profile_id = demo;

  -- About 60 views over the last two months, rising toward today.
  insert into public.profile_views (profile_id, viewed_at)
  select demo, now() - (power(random(), 1.6) * interval '60 days')
  from generate_series(1, 60);
end $$;
