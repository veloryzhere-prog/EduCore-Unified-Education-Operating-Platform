begin;
create table public.ec_promotions(
 id uuid primary key default gen_random_uuid(),org_id uuid not null,student_id uuid not null,source_batch uuid not null,target_batch uuid not null,
 reason text not null check(length(trim(reason)) between 5 and 500),approved_by uuid not null references auth.users(id),approved_at timestamptz not null default now(),
 check(source_batch<>target_batch),foreign key(org_id,source_batch,student_id) references public.ec_enrollments(org_id,batch_id,user_id),
 foreign key(org_id,target_batch,student_id) references public.ec_enrollments(org_id,batch_id,user_id)
);
alter table public.ec_promotions enable row level security;
revoke all on public.ec_promotions from public,anon,authenticated;
grant select on public.ec_promotions to authenticated;
create index ec_promotion_org on public.ec_promotions(org_id,approved_at desc);
create policy ec_promotion_read on public.ec_promotions for select to authenticated using(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]) or (student_id=auth.uid() and educore_private.is_member(org_id)) or educore_private.verified_guardian(org_id,student_id));
create function educore_private.promote_learner(o uuid,u uuid,b uuid,t uuid,reason_text text) returns uuid language plpgsql security definer set search_path='' as $$
declare x uuid;
begin
 if auth.uid() is null or auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.has_role(o,array['owner','admin']::public.ec_role[]) or b=t or length(trim(reason_text)) not between 5 and 500 then raise exception 'Access denied';end if;
 perform pg_advisory_xact_lock(hashtextextended(o::text||u::text,1944));
 if not exists(select 1 from public.ec_memberships m join public.ec_roles r using(org_id,user_id) where m.org_id=o and m.user_id=u and m.active and r.role='student') then raise exception 'Learner unavailable';end if;
 if not exists(select 1 from public.ec_batches q join public.ec_courses c on (c.org_id,c.id)=(q.org_id,q.course_id) where q.org_id=o and q.id=t and q.status='active' and c.status='published') then raise exception 'Target unavailable';end if;
 update public.ec_enrollments set status='expired' where org_id=o and user_id=u and batch_id=b and status='active' and starts_at<=now() and (ends_at is null or ends_at>now());
 if not found then raise exception 'Active source enrollment required';end if;
 insert into public.ec_enrollments(org_id,batch_id,user_id,status) values(o,t,u,'active');
 insert into public.ec_promotions(org_id,student_id,source_batch,target_batch,reason,approved_by) values(o,u,b,t,trim(reason_text),auth.uid()) returning id into x;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),'promote','enrollment',x::text);
 return x;
end $$;
create function public.ec_promote_learner(o uuid,u uuid,b uuid,t uuid,reason_text text) returns uuid language sql security invoker set search_path='' as $$select educore_private.promote_learner(o,u,b,t,reason_text)$$;
revoke all on function educore_private.promote_learner(uuid,uuid,uuid,uuid,text),public.ec_promote_learner(uuid,uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.promote_learner(uuid,uuid,uuid,uuid,text),public.ec_promote_learner(uuid,uuid,uuid,uuid,text) to authenticated;
-- Detect simultaneous published sessions for the same batch. Different batches may use different faculty.
create function educore_private.prevent_batch_schedule_overlap() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.published then
 perform pg_advisory_xact_lock(hashtextextended(new.org_id::text||new.batch_id::text,1945));
 if exists(select 1 from public.ec_class_sessions s where s.org_id=new.org_id and s.batch_id=new.batch_id and s.id<>new.id and s.published and s.starts_at<new.ends_at and s.ends_at>new.starts_at) then raise exception 'Published class overlaps another class in this batch';end if;
 end if;return new;
end $$;
revoke all on function educore_private.prevent_batch_schedule_overlap() from public,anon,authenticated;
create trigger ec_class_schedule_overlap before insert or update of published,starts_at,ends_at on public.ec_class_sessions for each row execute function educore_private.prevent_batch_schedule_overlap();
-- Review queue: teacher submits an immutable snapshot; only MFA administrator can approve unchanged text.
create table public.ec_content_reviews(
 id uuid primary key default gen_random_uuid(),org_id uuid not null,batch_id uuid not null,content_id uuid not null,kind text not null check(kind in ('section','activity')),
 snapshot jsonb not null,submitted_by uuid not null references auth.users(id),submitted_at timestamptz not null default now(),status text not null default 'pending' check(status in ('pending','approved','rejected')),reviewed_by uuid references auth.users(id),reviewed_at timestamptz,
 foreign key(org_id,batch_id) references public.ec_batches(org_id,id)
);
create unique index ec_review_pending on public.ec_content_reviews(org_id,kind,content_id) where status='pending';
create index ec_review_org on public.ec_content_reviews(org_id,submitted_at desc);
alter table public.ec_content_reviews enable row level security;
revoke all on public.ec_content_reviews from public,anon,authenticated;
grant select on public.ec_content_reviews to authenticated;
create policy ec_review_read on public.ec_content_reviews for select to authenticated using(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]) or (submitted_by=auth.uid() and educore_private.can_manage_learning_batch(org_id,batch_id)));
create function educore_private.restrict_learning_publication() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is not null and new.visible and (not old.visible or (to_jsonb(new)-'position') is distinct from (to_jsonb(old)-'position')) and (auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.has_role(new.org_id,array['owner','admin']::public.ec_role[])) then raise exception 'Administrator publication required; hide content before editing';end if;return new;
end $$;
revoke all on function educore_private.restrict_learning_publication() from public,anon,authenticated;
create trigger ec_section_publication before update on public.ec_learning_sections for each row execute function educore_private.restrict_learning_publication();
create trigger ec_activity_publication before update on public.ec_learning_activities for each row execute function educore_private.restrict_learning_publication();
create function educore_private.request_content_review(o uuid,b uuid,k text,x uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare snap jsonb;rid uuid;
begin
 if auth.uid() is null or auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.can_manage_learning_batch(o,b) then raise exception 'Access denied';end if;
 if k='section' then select to_jsonb(s) into snap from public.ec_learning_sections s where s.org_id=o and s.batch_id=b and s.id=x and not s.visible;
 elsif k='activity' then select to_jsonb(s) into snap from public.ec_learning_activities s where s.org_id=o and s.batch_id=b and s.id=x and not s.visible and s.kind='lesson';
 end if;
 if snap is null then raise exception 'Draft text content unavailable';end if;
 insert into public.ec_content_reviews(org_id,batch_id,content_id,kind,snapshot,submitted_by) values(o,b,x,k,snap,auth.uid()) returning id into rid;
 return rid;
end $$;
create function educore_private.resolve_content_review(o uuid,x uuid,approve boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare r public.ec_content_reviews%rowtype; snap jsonb;
begin
 if auth.uid() is null or auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.has_role(o,array['owner','admin']::public.ec_role[]) then raise exception 'Access denied';end if;
 select * into r from public.ec_content_reviews where id=x and org_id=o and status='pending' for update;
 if not found then return false;end if;
 if approve then
  if r.kind='section' then select to_jsonb(s) into snap from public.ec_learning_sections s where s.org_id=o and s.batch_id=r.batch_id and s.id=r.content_id for update;
  else select to_jsonb(s) into snap from public.ec_learning_activities s where s.org_id=o and s.batch_id=r.batch_id and s.id=r.content_id for update;end if;
  if snap is distinct from r.snapshot then raise exception 'Draft changed since request; reject and request new review';end if;
  if r.kind='section' then update public.ec_learning_sections set visible=true where id=r.content_id;
  else update public.ec_learning_activities set visible=true where id=r.content_id;end if;
 end if;
 update public.ec_content_reviews set status=case when approve then 'approved' else 'rejected' end,reviewed_by=auth.uid(),reviewed_at=now() where id=x;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),case when approve then 'approve' else 'reject' end,'content_review',x::text);
 return true;
end $$;
create function public.ec_request_content_review(o uuid,b uuid,k text,x uuid) returns uuid language sql security invoker set search_path='' as $$select educore_private.request_content_review(o,b,k,x)$$;
create function public.ec_resolve_content_review(o uuid,x uuid,approve boolean) returns boolean language sql security invoker set search_path='' as $$select educore_private.resolve_content_review(o,x,approve)$$;
revoke all on function educore_private.request_content_review(uuid,uuid,text,uuid),public.ec_request_content_review(uuid,uuid,text,uuid),educore_private.resolve_content_review(uuid,uuid,boolean),public.ec_resolve_content_review(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function educore_private.request_content_review(uuid,uuid,text,uuid),public.ec_request_content_review(uuid,uuid,text,uuid),educore_private.resolve_content_review(uuid,uuid,boolean),public.ec_resolve_content_review(uuid,uuid,boolean) to authenticated;
commit;
