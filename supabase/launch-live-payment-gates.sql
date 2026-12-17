begin;
alter table public.ec_refund_requests add column mode text not null default 'test' check(mode in ('test','live')),add column access_reviewed_at timestamptz,add column access_reviewed_by uuid references auth.users(id),add column access_review_reason text check(length(trim(access_review_reason)) between 5 and 500);
create or replace function educore_private.request_refund(o uuid,x uuid,why text) returns uuid language plpgsql security definer set search_path='' as $$
declare p public.ec_payment_orders%rowtype; rid uuid;
begin
 select * into p from public.ec_payment_orders where id=x and org_id=o and payer_id=auth.uid() and state='captured' for update;
 if not found or not educore_private.is_member(o) or length(trim(why)) not between 5 and 500 then raise exception 'Refund unavailable';end if;
 insert into public.ec_refund_requests(order_id,org_id,payer_id,amount_paise,reason,mode) values(p.id,o,p.payer_id,p.amount_paise,trim(why),p.mode) on conflict(order_id) do nothing returning id into rid;
 if rid is null then select id into rid from public.ec_refund_requests where order_id=x;end if;
 return rid;
end $$;
create function educore_private.resolve_refund_access(o uuid,x uuid,why text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.has_role(o,array['owner','admin']::public.ec_role[]) or length(trim(why)) not between 5 and 500 then raise exception 'Access denied';end if;
 update public.ec_refund_requests set access_reviewed_at=now(),access_reviewed_by=auth.uid(),access_review_reason=trim(why) where org_id=o and id=x and mode='live' and state='processed' and access_reviewed_at is null;
 if not found then return false;end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),'review_access','refund_request',x::text);
 return true;
end $$;
create function public.ec_resolve_refund_access(o uuid,x uuid,why text) returns boolean language sql security invoker set search_path='' as $$select educore_private.resolve_refund_access(o,x,why)$$;
revoke all on function educore_private.resolve_refund_access(uuid,uuid,text),public.ec_resolve_refund_access(uuid,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.resolve_refund_access(uuid,uuid,text),public.ec_resolve_refund_access(uuid,uuid,text) to authenticated;
commit;
