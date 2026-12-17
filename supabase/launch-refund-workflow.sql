begin;
-- Full sandbox refunds only. No entitlement or invoice mutation in this migration.
create table public.ec_refund_requests(
 id uuid primary key default gen_random_uuid(),order_id uuid not null unique references public.ec_payment_orders(id),org_id uuid not null references public.ec_organizations(id),
 payer_id uuid not null references auth.users(id),amount_paise integer not null check(amount_paise>0),reason text not null check(length(trim(reason)) between 5 and 500),
 state text not null default 'requested' check(state in ('requested','rejected','approved','processing','processed','failed','review')),
 provider_refund_id text unique,requested_at timestamptz not null default now(),reviewed_by uuid references auth.users(id),reviewed_at timestamptz,processed_at timestamptz
);
alter table public.ec_refund_requests enable row level security;
revoke all on public.ec_refund_requests from public,anon,authenticated;
grant select on public.ec_refund_requests to authenticated;
grant select,update(state,provider_refund_id,processed_at) on public.ec_refund_requests to service_role;
create index ec_refund_org on public.ec_refund_requests(org_id,requested_at desc);
create policy ec_refund_read on public.ec_refund_requests for select to authenticated using((payer_id=auth.uid() and educore_private.is_member(org_id)) or (auth.jwt()->>'aal'='aal2' and educore_private.has_role(org_id,array['owner','admin','finance']::public.ec_role[])));
create function educore_private.request_refund(o uuid,x uuid,why text) returns uuid language plpgsql security definer set search_path='' as $$
declare p public.ec_payment_orders%rowtype; rid uuid;
begin
 select * into p from public.ec_payment_orders where id=x and org_id=o and payer_id=auth.uid() and mode='test' and state='captured' for update;
 if not found or not educore_private.is_member(o) or length(trim(why)) not between 5 and 500 then raise exception 'Refund unavailable';end if;
 insert into public.ec_refund_requests(order_id,org_id,payer_id,amount_paise,reason) values(p.id,o,p.payer_id,p.amount_paise,trim(why)) on conflict(order_id) do nothing returning id into rid;
 if rid is null then select id into rid from public.ec_refund_requests where order_id=x;end if;
 return rid;
end $$;
create function educore_private.review_refund(o uuid,x uuid,approve boolean) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.has_role(o,array['owner','admin','finance']::public.ec_role[]) then raise exception 'Access denied';end if;
 update public.ec_refund_requests set state=case when approve then 'approved' else 'rejected' end,reviewed_by=auth.uid(),reviewed_at=now() where org_id=o and id=x and state='requested' and payer_id<>auth.uid();
 if not found then return false;end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),case when approve then 'approve' else 'reject' end,'refund_request',x::text);
 return true;
end $$;
create function public.ec_request_refund(o uuid,x uuid,why text) returns uuid language sql security invoker set search_path='' as $$select educore_private.request_refund(o,x,why)$$;
create function public.ec_review_refund(o uuid,x uuid,approve boolean) returns boolean language sql security invoker set search_path='' as $$select educore_private.review_refund(o,x,approve)$$;
revoke all on function educore_private.request_refund(uuid,uuid,text),educore_private.review_refund(uuid,uuid,boolean),public.ec_request_refund(uuid,uuid,text),public.ec_review_refund(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function educore_private.request_refund(uuid,uuid,text),educore_private.review_refund(uuid,uuid,boolean),public.ec_request_refund(uuid,uuid,text),public.ec_review_refund(uuid,uuid,boolean) to authenticated;
commit;
