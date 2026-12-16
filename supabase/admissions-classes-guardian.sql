begin;
create table public.ec_admission_requests(
 id uuid primary key default gen_random_uuid(),listing_id uuid not null references public.ec_catalog_listings(id),user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 status text not null default 'submitted' check(status in ('submitted','contacted','accepted','declined','withdrawn')),created_at timestamptz not null default now(),unique(listing_id,user_id));
alter table public.ec_admission_requests enable row level security;
revoke all on public.ec_admission_requests from public,anon,authenticated;
grant select,insert(listing_id),update(status) on public.ec_admission_requests to authenticated;
create policy ec_admissions_self_read on public.ec_admission_requests for select to authenticated using(user_id=(select auth.uid()));
create policy ec_admissions_self_insert on public.ec_admission_requests for insert to authenticated with check(user_id=(select auth.uid()) and status='submitted' and exists(select 1 from public.ec_catalog_listings l where l.id=listing_id and l.published));
create policy ec_admissions_staff_read on public.ec_admission_requests for select to authenticated using(exists(select 1 from public.ec_catalog_listings l where l.id=listing_id and educore_private.has_role(l.org_id,array['owner','admin']::public.ec_role[])));
create policy ec_admissions_staff_update on public.ec_admission_requests for update to authenticated using(exists(select 1 from public.ec_catalog_listings l where l.id=listing_id and educore_private.has_role(l.org_id,array['owner','admin']::public.ec_role[]))) with check(status in ('contacted','accepted','declined') and exists(select 1 from public.ec_catalog_listings l where l.id=listing_id and educore_private.has_role(l.org_id,array['owner','admin']::public.ec_role[])));
create policy ec_admissions_self_withdraw on public.ec_admission_requests for update to authenticated using(user_id=(select auth.uid()) and status in ('submitted','contacted')) with check(user_id=(select auth.uid()) and status='withdrawn');
create table public.ec_class_sessions(id uuid primary key default gen_random_uuid(),org_id uuid not null,batch_id uuid not null,title text not null check(length(trim(title)) between 1 and 180),starts_at timestamptz not null,ends_at timestamptz not null,meeting_url text check(meeting_url is null or (length(meeting_url)<=1000 and meeting_url ~ '^https://(meet[.]google[.]com|zoom[.]us|[a-zA-Z0-9-]+[.]zoom[.]us|teams[.]microsoft[.]com)/[^[:space:]]+$')),published boolean not null default false,check(ends_at>starts_at),foreign key(org_id,batch_id) references public.ec_batches(org_id,id));
alter table public.ec_class_sessions enable row level security;
revoke all on public.ec_class_sessions from public,anon,authenticated;
grant select,insert(org_id,batch_id,title,starts_at,ends_at,meeting_url),update(published) on public.ec_class_sessions to authenticated;
create policy ec_class_read on public.ec_class_sessions for select to authenticated using(educore_private.can_manage_learning_batch(org_id,batch_id) or (published and educore_private.is_learning_student(org_id,batch_id)));
create policy ec_class_create on public.ec_class_sessions for insert to authenticated with check(not published and educore_private.can_manage_learning_batch(org_id,batch_id));
create policy ec_class_publish on public.ec_class_sessions for update to authenticated using(educore_private.can_manage_learning_batch(org_id,batch_id)) with check(educore_private.can_manage_learning_batch(org_id,batch_id));
create trigger ec_class_audit after insert or update on public.ec_class_sessions for each row execute function educore_private.audit_academic_change();
-- A guardian sees limited academic summaries only for active, verified links.
create function educore_private.guardian_summary(o uuid) returns table(student_id uuid,display_name text,active_batches bigint,completed_activities bigint,submitted_tests bigint,submitted_assignments bigint) language sql stable security definer set search_path='' as $$
select g.student_id,p.display_name,
(select count(*) from public.ec_enrollments e where e.org_id=o and e.user_id=g.student_id and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>now())),
(select count(*) from public.ec_learning_completion c where c.org_id=o and c.user_id=g.student_id),
(select count(*) from public.ec_exam_attempts a where a.org_id=o and a.user_id=g.student_id and a.submitted_at is not null),
(select count(*) from public.ec_assignment_submissions a where a.org_id=o and a.user_id=g.student_id)
from public.ec_guardian_links g join public.ec_memberships m on m.org_id=g.org_id and m.user_id=g.student_id and m.active
left join public.ec_profiles p on p.user_id=g.student_id
where g.org_id=o and g.guardian_id=(select auth.uid()) and g.verified_at is not null and g.revoked_at is null and educore_private.has_role(o,array['parent']::public.ec_role[])
$$;
revoke all on function educore_private.guardian_summary(uuid) from public,anon,authenticated;
grant execute on function educore_private.guardian_summary(uuid) to authenticated;
create function public.ec_guardian_summary(o uuid) returns table(student_id uuid,display_name text,active_batches bigint,completed_activities bigint,submitted_tests bigint,submitted_assignments bigint) language sql stable security invoker set search_path='' as $$ select * from educore_private.guardian_summary(o) $$;
revoke all on function public.ec_guardian_summary(uuid) from public,anon,authenticated;
grant execute on function public.ec_guardian_summary(uuid) to authenticated;
commit;