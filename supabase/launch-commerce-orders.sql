begin;
-- Checkout records hold trusted database prices; only a verified provider worker can settle.
create table public.ec_payment_orders(
 id uuid primary key default gen_random_uuid(),org_id uuid not null references public.ec_organizations(id),
 payer_id uuid not null references auth.users(id),student_id uuid not null,invoice_id uuid references public.ec_fee_invoices(id),listing_id uuid references public.ec_batch_listings(id),
 batch_id uuid,valid_until date, amount_paise integer not null check(amount_paise between 100 and 100000000),mode text not null check(mode in ('test','live')),
 state text not null default 'pending' check(state in ('pending','creating','ready','captured','review','void')),
 provider_order_id text unique,provider_payment_id text unique,created_at timestamptz not null default now(),captured_at timestamptz,
 check((invoice_id is not null and listing_id is null and batch_id is null) or (listing_id is not null and invoice_id is null and batch_id is not null and valid_until is not null)),
 foreign key(org_id,student_id) references public.ec_memberships(org_id,user_id),foreign key(org_id,batch_id) references public.ec_batches(org_id,id)
);
create unique index ec_orders_invoice_once on public.ec_payment_orders(invoice_id,mode) where invoice_id is not null and state<>'void';
create unique index ec_orders_batch_once on public.ec_payment_orders(org_id,student_id,batch_id,mode) where batch_id is not null and state<>'void';
create index ec_orders_payer on public.ec_payment_orders(payer_id,created_at desc);
create index ec_orders_student on public.ec_payment_orders(org_id,student_id,created_at desc);
alter table public.ec_payment_orders enable row level security;
revoke all on public.ec_payment_orders from public,anon,authenticated;
grant select on public.ec_payment_orders to authenticated;
grant select,update(state,provider_order_id) on public.ec_payment_orders to service_role;
create policy ec_order_read on public.ec_payment_orders for select to authenticated using((payer_id=(select auth.uid()) and educore_private.is_member(org_id)) or educore_private.has_role(org_id,array['owner','admin','finance']::public.ec_role[]));
create function educore_private.begin_order(o uuid,k text,x uuid,m text) returns uuid language plpgsql security definer set search_path='' as $$
declare i public.ec_fee_invoices%rowtype; l public.ec_batch_listings%rowtype; result uuid; learner uuid; amt integer; batch uuid; until_date date;
begin
 if auth.uid() is null or m not in ('test','live') or not educore_private.is_member(o) then raise exception 'Access denied';end if;
 perform pg_advisory_xact_lock(hashtextextended(o::text||x::text||m,1880));
 if k='invoice' then
  select * into i from public.ec_fee_invoices where id=x and org_id=o and status='open';
  if not found or not ((i.student_id=auth.uid() and educore_private.has_role(o,array['student']::public.ec_role[])) or educore_private.verified_guardian(o,i.student_id)) then raise exception 'Invoice unavailable';end if;
  learner:=i.student_id;amt:=i.amount_paise;
  select id into result from public.ec_payment_orders where invoice_id=x and mode=m and state<>'void' and payer_id=auth.uid();
 elsif k='batch' then
  if not educore_private.has_role(o,array['student']::public.ec_role[]) then raise exception 'Student membership required';end if;
  select bl.* into l from public.ec_batch_listings bl join public.ec_batches b on (b.org_id,b.id)=(bl.org_id,bl.batch_id) join public.ec_courses c on (c.org_id,c.id)=(b.org_id,b.course_id) where bl.id=x and bl.org_id=o and bl.published and bl.valid_until>=current_date and b.status='active' and c.status='published';
  if not found or exists(select 1 from public.ec_enrollments e where e.org_id=o and e.batch_id=l.batch_id and e.user_id=auth.uid() and e.status in ('active','revoked')) then raise exception 'Batch unavailable or already enrolled';end if;
  learner:=auth.uid();amt:=l.price_paise;batch:=l.batch_id;until_date:=l.valid_until;
  select id into result from public.ec_payment_orders where org_id=o and batch_id=batch and student_id=learner and mode=m and state<>'void' and payer_id=auth.uid();
 else raise exception 'Invalid purchase';end if;
 if result is not null then return result;end if;
 if amt<100 then raise exception 'Amount below payment minimum';end if;
 if (select count(*) from public.ec_payment_orders where payer_id=auth.uid() and created_at>now()-interval '1 hour')>=10 then raise exception 'Order limit';end if;
 insert into public.ec_payment_orders(org_id,payer_id,student_id,invoice_id,listing_id,batch_id,valid_until,amount_paise,mode) values(o,auth.uid(),learner,i.id,l.id,batch,until_date,amt,m) returning id into result;
 return result;
end $$;
create function public.ec_begin_order(o uuid,k text,x uuid,m text) returns uuid language sql security invoker set search_path='' as $$select educore_private.begin_order(o,k,x,m)$$;
revoke all on function educore_private.begin_order(uuid,text,uuid,text),public.ec_begin_order(uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.begin_order(uuid,text,uuid,text),public.ec_begin_order(uuid,text,uuid,text) to authenticated;
-- Exclusive trusted settlement. Test captures must never change actual fee or enrollment.
create function public.ec_settle_order(p_order text,p_payment text,p_amount integer,p_mode text) returns text language plpgsql security invoker set search_path='' as $$
declare r public.ec_payment_orders%rowtype; ready boolean;
begin
 if current_user not in ('service_role','postgres') then raise exception 'Access denied';end if;
 select * into r from public.ec_payment_orders where provider_order_id=p_order and mode=p_mode for update;
 if not found or r.amount_paise<>p_amount then raise exception 'Order mismatch';end if;
 if r.state='captured' and r.provider_payment_id=p_payment then return 'captured';end if;
 if r.state<>'ready' then raise exception 'Order not ready';end if;
 if p_mode='live' then
  if r.invoice_id is not null then
   update public.ec_fee_invoices set status='paid' where id=r.invoice_id and org_id=r.org_id and status='open' and amount_paise=r.amount_paise;
   if not found then update public.ec_payment_orders set state='review',provider_payment_id=p_payment where id=r.id;return 'review';end if;
  else
   select exists(select 1 from public.ec_memberships m join public.ec_roles rr using(org_id,user_id) join public.ec_batches b on b.org_id=m.org_id join public.ec_courses c on (c.org_id,c.id)=(b.org_id,b.course_id) where m.org_id=r.org_id and m.user_id=r.student_id and m.active and rr.role='student' and b.id=r.batch_id and b.status='active' and c.status='published' and r.valid_until>=current_date) into ready;
   if not ready or exists(select 1 from public.ec_enrollments e where e.org_id=r.org_id and e.batch_id=r.batch_id and e.user_id=r.student_id and e.status='revoked') then update public.ec_payment_orders set state='review',provider_payment_id=p_payment where id=r.id;return 'review';end if;
   insert into public.ec_enrollments(org_id,batch_id,user_id,status,starts_at,ends_at) values(r.org_id,r.batch_id,r.student_id,'active',now(),(r.valid_until+1)::timestamp at time zone 'Asia/Kolkata')
   on conflict(org_id,batch_id,user_id) do update set status='active',starts_at=now(),ends_at=excluded.ends_at where ec_enrollments.status in ('pending','expired');
   if not found then update public.ec_payment_orders set state='review',provider_payment_id=p_payment where id=r.id;return 'review';end if;
  end if;
 end if;
 update public.ec_payment_orders set state='captured',provider_payment_id=p_payment,captured_at=now() where id=r.id;
 return 'captured';
end $$;
revoke all on function public.ec_settle_order(text,text,integer,text) from public,anon,authenticated;
grant execute on function public.ec_settle_order(text,text,integer,text) to service_role;
grant select on public.ec_memberships,public.ec_roles,public.ec_batches,public.ec_courses,public.ec_enrollments to service_role;
grant insert,update on public.ec_enrollments to service_role;
grant update(state,provider_payment_id,captured_at) on public.ec_payment_orders to service_role;
commit;
