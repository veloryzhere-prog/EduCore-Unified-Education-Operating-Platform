begin;
create function educore_private.operations_summary(o uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.has_role(o,array['owner','admin']::public.ec_role[]) then raise exception 'Access denied';end if;
 return jsonb_build_object(
 'orders_reconcile',(select count(*) from public.ec_payment_orders where org_id=o and state in ('creating','review')),
 'refund_review',(select count(*) from public.ec_refund_requests where org_id=o and state in ('requested','approved','processing','review')),
 'refund_access_review',(select count(*) from public.ec_refund_requests where org_id=o and mode='live' and state='processed' and access_reviewed_at is null),
 'curriculum_review',(select count(*) from public.ec_content_reviews where org_id=o and status='pending'),
 'classes_unassigned',(select count(*) from public.ec_class_sessions where org_id=o and starts_at>now() and faculty_id is null),
 'email_failed',(select count(*) from public.ec_reminder_delivery d join public.ec_class_sessions c on c.id=d.session_id where c.org_id=o and d.created_at>now()-interval '7 days' and (d.state='failed' or (d.state='sending' and d.attempts>=3))),
 'push_failed',(select count(*) from public.ec_push_deliveries d join public.ec_class_sessions c on c.id=d.session_id where c.org_id=o and d.created_at>now()-interval '7 days' and (d.state='failed' or (d.state='sending' and d.attempts>=3))));
end $$;
create function public.ec_operations_summary(o uuid) returns jsonb language sql security invoker set search_path='' as $$select educore_private.operations_summary(o)$$;
revoke all on function educore_private.operations_summary(uuid),public.ec_operations_summary(uuid) from public,anon,authenticated;
grant execute on function educore_private.operations_summary(uuid),public.ec_operations_summary(uuid) to authenticated;
commit;
