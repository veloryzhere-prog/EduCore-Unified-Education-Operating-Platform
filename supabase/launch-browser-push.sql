begin;
create table public.ec_push_subscriptions(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id) on delete cascade,endpoint text not null unique check(length(endpoint)<=2048),p256dh text not null check(length(p256dh)=87),auth_key text not null check(length(auth_key)=22),created_at timestamptz not null default now()
);
alter table public.ec_push_subscriptions enable row level security;
revoke all on public.ec_push_subscriptions from public,anon,authenticated;
grant select,insert,update(p256dh,auth_key),delete on public.ec_push_subscriptions to service_role;
create index ec_push_user on public.ec_push_subscriptions(user_id);
create table public.ec_push_deliveries(
 id uuid primary key default gen_random_uuid(),subscription_id uuid not null references public.ec_push_subscriptions(id) on delete cascade,session_id uuid not null references public.ec_class_sessions(id) on delete cascade,
 state text not null default 'pending' check(state in ('pending','sending','sent','failed')),attempts integer not null default 0,attempted_at timestamptz,created_at timestamptz not null default now(),unique(subscription_id,session_id)
);
alter table public.ec_push_deliveries enable row level security;
revoke all on public.ec_push_deliveries from public,anon,authenticated;
grant select,update(state) on public.ec_push_deliveries to service_role;
create index ec_push_delivery_state on public.ec_push_deliveries(state,created_at);
create function public.ec_claim_push_reminders() returns table(delivery_id uuid,subscription_id uuid,endpoint text,p256dh text,auth_key text) language plpgsql security definer set search_path='' as $$
begin
 if coalesce(auth.role(),'')<>'service_role' then raise exception 'Access denied';end if;
 perform pg_advisory_xact_lock(194602);
 insert into public.ec_push_deliveries(subscription_id,session_id)
 select distinct p.id,c.id from public.ec_class_sessions c join public.ec_enrollments e using(org_id,batch_id) join public.ec_memberships m using(org_id,user_id) join public.ec_roles r using(org_id,user_id) join public.ec_push_subscriptions p on p.user_id=e.user_id
 where c.published and c.starts_at>now() and c.starts_at<=now()+interval '30 minutes' and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>c.starts_at) and m.active and r.role='student'
 and not exists(select 1 from public.ec_push_deliveries d where d.subscription_id=p.id and d.session_id=c.id)
 limit 200 on conflict do nothing;
 return query with eligible as (
 select d.id,p.id sub_id,p.endpoint ep,p.p256dh pk,p.auth_key ak from public.ec_push_deliveries d join public.ec_push_subscriptions p on p.id=d.subscription_id join public.ec_class_sessions c on c.id=d.session_id
 join public.ec_enrollments e on (e.org_id,e.batch_id,e.user_id)=(c.org_id,c.batch_id,p.user_id) join public.ec_memberships m on(m.org_id,m.user_id)=(e.org_id,e.user_id) join public.ec_roles r on(r.org_id,r.user_id)=(e.org_id,e.user_id)
 where (d.state='pending' or (d.state='sending' and d.attempted_at<now()-interval '5 minutes')) and d.attempts<3 and c.published and c.starts_at>now() and c.starts_at<=now()+interval '30 minutes' and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>c.starts_at) and m.active and r.role='student'
 order by d.created_at limit 20 for update of d skip locked
 ),claimed as (update public.ec_push_deliveries d set state='sending',attempts=d.attempts+1,attempted_at=now() from eligible v where d.id=v.id returning d.id)
 select v.id,v.sub_id,v.ep,v.pk,v.ak from eligible v join claimed c on c.id=v.id;
end $$;
revoke all on function public.ec_claim_push_reminders() from public,anon,authenticated;
grant execute on function public.ec_claim_push_reminders() to service_role;
commit;
