begin;
-- Guardians see schedule metadata only, never classroom join links.
create function educore_private.guardian_schedule(o uuid) returns table(student_id uuid,session_id uuid,title text,starts_at timestamptz,ends_at timestamptz,batch_title text) language sql stable security definer set search_path='' as $$
 select distinct e.user_id,c.id,c.title,c.starts_at,c.ends_at,b.title from public.ec_enrollments e join public.ec_class_sessions c using(org_id,batch_id) join public.ec_batches b on (b.org_id,b.id)=(e.org_id,e.batch_id)
 where e.org_id=o and auth.uid() is not null and educore_private.verified_guardian(o,e.user_id) and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>c.starts_at) and c.published and c.starts_at>now() and c.starts_at<now()+interval '7 days' order by 4 limit 100
$$;
create function public.ec_guardian_schedule(o uuid) returns table(student_id uuid,session_id uuid,title text,starts_at timestamptz,ends_at timestamptz,batch_title text) language sql security invoker set search_path='' as $$select * from educore_private.guardian_schedule(o)$$;
revoke all on function educore_private.guardian_schedule(uuid),public.ec_guardian_schedule(uuid) from public,anon,authenticated;
grant execute on function educore_private.guardian_schedule(uuid),public.ec_guardian_schedule(uuid) to authenticated;
commit;
