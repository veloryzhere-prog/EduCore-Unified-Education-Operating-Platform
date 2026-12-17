begin;
-- Versioned grade report snapshots. Human publication only, no computed promotion or final letter grade.
create table public.ec_report_cards(
 id uuid primary key default gen_random_uuid(),org_id uuid not null,batch_id uuid not null,student_id uuid not null,term text not null check(length(trim(term)) between 1 and 80),
 version integer not null check(version>0),created_by uuid not null references auth.users(id),created_at timestamptz not null default now(),
 status text not null default 'draft' check(status in ('draft','published','withdrawn')),published_at timestamptz,
 scores jsonb not null check(jsonb_typeof(scores)='array' and jsonb_array_length(scores)>0),
 unique(org_id,batch_id,student_id,term,version),foreign key(org_id,batch_id,student_id) references public.ec_enrollments(org_id,batch_id,user_id)
);
create index ec_report_cards_creator on public.ec_report_cards(created_by);
create index ec_report_cards_learner on public.ec_report_cards(org_id,student_id,created_at desc);
alter table public.ec_report_cards enable row level security;
revoke all on public.ec_report_cards from public,anon,authenticated;
grant select on public.ec_report_cards to authenticated;
create policy ec_report_card_read on public.ec_report_cards for select to authenticated using(
 educore_private.can_manage_learning_batch(org_id,batch_id) or (status='published' and ((student_id=(select auth.uid()) and educore_private.has_role(org_id,array['student']::public.ec_role[])) or educore_private.verified_guardian(org_id,student_id)))
);
create function educore_private.draft_report_card(o uuid,b uuid,u uuid,t text) returns uuid language plpgsql security definer set search_path='' as $$
declare x uuid;v integer;scores_snapshot jsonb;
begin
 if auth.uid() is null or not educore_private.can_manage_learning_batch(o,b) or (auth.jwt()->>'aal') is distinct from 'aal2' or length(trim(t)) not between 1 and 80 then raise exception 'Access denied';end if;
 if not exists(select 1 from public.ec_enrollments e join public.ec_memberships m using(org_id,user_id) join public.ec_roles r using(org_id,user_id) where e.org_id=o and e.batch_id=b and e.user_id=u and m.active and r.role='student') then raise exception 'Learner not enrolled';end if;
 perform pg_advisory_xact_lock(hashtextextended(o::text||b::text||u::text||trim(t),1843));
 select jsonb_agg(jsonb_build_object('assessment',z.assessment,'kind',z.kind,'score',z.score,'max_score',z.max_score,'recorded_at',z.recorded_at) order by z.recorded_at) into scores_snapshot from (
 select e.title assessment,'exam'::text kind,a.score,a.max_score,a.submitted_at recorded_at from public.ec_exam_attempts a join public.ec_exams e on (e.org_id,e.batch_id,e.id)=(a.org_id,a.batch_id,a.exam_id)
 where a.org_id=o and a.batch_id=b and a.user_id=u and a.submitted_at is not null and a.score is not null
 union all
 select e.title,'assignment',a.score,e.max_score,a.graded_at from public.ec_assignment_submissions a join public.ec_assignments e on (e.org_id,e.batch_id,e.id)=(a.org_id,a.batch_id,a.assignment_id)
 where a.org_id=o and a.batch_id=b and a.user_id=u and a.graded_at is not null and a.score is not null
 ) z;
 if scores_snapshot is null then raise exception 'No graded assessments';end if;
 select coalesce(max(version),0)+1 into v from public.ec_report_cards where org_id=o and batch_id=b and student_id=u and term=trim(t);
 insert into public.ec_report_cards(org_id,batch_id,student_id,term,version,created_by,scores) values(o,b,u,trim(t),v,auth.uid(),scores_snapshot) returning id into x;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),'draft','report_card',x::text);return x;
end $$;
create function educore_private.publish_report_card(o uuid,x uuid,op text) returns boolean language plpgsql security definer set search_path='' as $$
declare r public.ec_report_cards%rowtype;
begin
 if auth.uid() is null or not educore_private.has_role(o,array['owner','admin']::public.ec_role[]) or (auth.jwt()->>'aal') is distinct from 'aal2' then return false;end if;
 select * into r from public.ec_report_cards where id=x and org_id=o;
 if not found then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended(o::text||r.batch_id::text||r.student_id::text||r.term,1843));
 select * into r from public.ec_report_cards where id=x and org_id=o for update;
 if op='publish' and r.status='draft' then
  if exists(select 1 from public.ec_report_cards c where c.org_id=o and c.batch_id=r.batch_id and c.student_id=r.student_id and c.term=r.term and c.version>r.version and c.status='published') then return false;end if;
  update public.ec_report_cards set status='withdrawn' where org_id=o and batch_id=r.batch_id and student_id=r.student_id and term=r.term and status='published';
  update public.ec_report_cards set status='published',published_at=now() where id=x;
 elsif op='withdraw' and r.status='published' then update public.ec_report_cards set status='withdrawn' where id=x;
 else return false;end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),op,'report_card',x::text);return true;
end $$;
create function public.ec_draft_report_card(o uuid,b uuid,u uuid,t text) returns uuid language sql security invoker set search_path='' as $$select educore_private.draft_report_card(o,b,u,t)$$;
create function public.ec_publish_report_card(o uuid,x uuid,op text) returns boolean language sql security invoker set search_path='' as $$select educore_private.publish_report_card(o,x,op)$$;
revoke all on function educore_private.draft_report_card(uuid,uuid,uuid,text),educore_private.publish_report_card(uuid,uuid,text),public.ec_draft_report_card(uuid,uuid,uuid,text),public.ec_publish_report_card(uuid,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.draft_report_card(uuid,uuid,uuid,text),educore_private.publish_report_card(uuid,uuid,text),public.ec_draft_report_card(uuid,uuid,uuid,text),public.ec_publish_report_card(uuid,uuid,text) to authenticated;
commit;
