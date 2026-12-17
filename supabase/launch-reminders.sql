begin;
create table public.ec_notification_preferences(
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 email_class_reminders boolean not null default false
);
alter table public.ec_notification_preferences enable row level security;
revoke all on public.ec_notification_preferences from public,anon,authenticated;
grant select,insert(user_id,email_class_reminders),update(email_class_reminders) on public.ec_notification_preferences to authenticated;
create policy ec_notification_pref_read on public.ec_notification_preferences for select to authenticated using(user_id=(select auth.uid()));
create policy ec_notification_pref_insert on public.ec_notification_preferences for insert to authenticated with check(user_id=(select auth.uid()));
create policy ec_notification_pref_update on public.ec_notification_preferences for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create table public.ec_reminder_delivery(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,session_id uuid not null references public.ec_class_sessions(id) on delete cascade,
 state text not null default 'pending' check(state in ('pending','sending','sent','failed','cancelled')),attempts integer not null default 0,created_at timestamptz not null default now(),attempted_at timestamptz,
 unique(user_id,session_id)
);
alter table public.ec_reminder_delivery enable row level security;
revoke all on public.ec_reminder_delivery from public,anon,authenticated;
grant select,update(state) on public.ec_reminder_delivery to service_role;
create index ec_reminder_state on public.ec_reminder_delivery(state,created_at);
create index ec_class_reminder_time on public.ec_class_sessions(starts_at) where published;
-- Only opt-in, confirmed accounts with currently valid learner enrollment. No email addresses in the durable queue.
create function public.ec_claim_class_reminders() returns table(delivery_id uuid,email text,starts_at timestamptz) language plpgsql security definer set search_path='' as $$
begin
 if coalesce(auth.role(),'')<>'service_role' then raise exception 'Access denied';end if;
 perform pg_advisory_xact_lock(194601);
 insert into public.ec_reminder_delivery(user_id,session_id)
 select distinct e.user_id,s.id from public.ec_class_sessions s join public.ec_enrollments e using(org_id,batch_id)
 join public.ec_memberships m using(org_id,user_id) join public.ec_roles r using(org_id,user_id)
 join public.ec_notification_preferences p on p.user_id=e.user_id join auth.users u on u.id=e.user_id
 where s.published and s.starts_at>now() and s.starts_at<=now()+interval '24 hours' and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>s.starts_at)
 and m.active and r.role='student' and p.email_class_reminders and u.email_confirmed_at is not null and u.email is not null
 limit 200 on conflict(user_id,session_id) do nothing;
 return query with eligible as (
 select d.id,u.email::text mail,s.starts_at start_time from public.ec_reminder_delivery d
 join public.ec_class_sessions s on s.id=d.session_id join public.ec_enrollments e on (e.org_id,e.batch_id,e.user_id)=(s.org_id,s.batch_id,d.user_id)
 join public.ec_memberships m on(m.org_id,m.user_id)=(e.org_id,e.user_id) join public.ec_roles r on(r.org_id,r.user_id)=(e.org_id,e.user_id)
 join public.ec_notification_preferences p on p.user_id=d.user_id join auth.users u on u.id=d.user_id
 where (d.state='pending' or (d.state='sending' and d.attempted_at<now()-interval '15 minutes')) and d.attempts<3
 and d.created_at>now()-interval '23 hours' and s.published and s.starts_at>now() and s.starts_at<=now()+interval '24 hours'
 and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>s.starts_at)
 and m.active and r.role='student' and p.email_class_reminders and u.email_confirmed_at is not null and u.email is not null
 order by d.created_at limit 25 for update of d skip locked
 ), claimed as (update public.ec_reminder_delivery d set state='sending',attempts=d.attempts+1,attempted_at=now() from eligible v where d.id=v.id returning d.id)
 select v.id,v.mail,v.start_time from eligible v join claimed c on c.id=v.id;
end $$;
revoke all on function public.ec_claim_class_reminders() from public,anon,authenticated;
grant execute on function public.ec_claim_class_reminders() to service_role;
commit;
