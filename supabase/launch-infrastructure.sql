-- Additive I–L foundations. No sample rows, payment capture, or access grants to users.
begin;
create function educore_private.verified_guardian(o uuid,u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and educore_private.has_role(o,array['parent']::public.ec_role[]) and exists(
 select 1 from public.ec_guardian_links g join public.ec_memberships m on m.org_id=g.org_id and m.user_id=g.student_id and m.active
 join public.ec_roles r on r.org_id=g.org_id and r.user_id=g.student_id and r.role='student'
 where g.org_id=o and g.student_id=u and g.guardian_id=auth.uid() and g.verified_at is not null and g.revoked_at is null)
$$;
revoke all on function educore_private.verified_guardian(uuid,uuid) from public,anon,authenticated;
grant execute on function educore_private.verified_guardian(uuid,uuid) to authenticated;

-- Real institution fee requests; no invoice can be marked paid by a browser.
create table public.ec_fee_invoices(
 id uuid primary key default gen_random_uuid(), org_id uuid not null, student_id uuid not null,
 title text not null check(length(trim(title)) between 1 and 160), amount_paise integer not null check(amount_paise between 1 and 100000000),
 currency text not null default 'INR' check(currency='INR'), due_on date not null,
 status text not null default 'open' check(status in ('open','cancelled','paid')), created_at timestamptz not null default now(),
 foreign key(org_id,student_id) references public.ec_memberships(org_id,user_id)
);
create index ec_fee_invoice_student on public.ec_fee_invoices(org_id,student_id,created_at desc);
alter table public.ec_fee_invoices enable row level security;
revoke all on public.ec_fee_invoices from public,anon,authenticated;
grant select on public.ec_fee_invoices to authenticated;
grant select,insert,update on public.ec_fee_invoices to service_role;
create policy ec_invoice_read on public.ec_fee_invoices for select to authenticated using(
 educore_private.has_role(org_id,array['owner','admin','finance']::public.ec_role[]) or
 (student_id=(select auth.uid()) and educore_private.has_role(org_id,array['student']::public.ec_role[])) or educore_private.verified_guardian(org_id,student_id));
create function educore_private.issue_fee(o uuid,u uuid,t text,a integer,d date) returns uuid language plpgsql security definer set search_path='' as $$
declare invoice uuid;
begin
 if auth.uid() is null or not educore_private.has_role(o,array['owner','admin','finance']::public.ec_role[]) or (auth.jwt()->>'aal') is distinct from 'aal2' then raise exception 'Access denied'; end if;
 if not exists(select 1 from public.ec_memberships m join public.ec_roles r using(org_id,user_id) where m.org_id=o and m.user_id=u and m.active and r.role='student') then raise exception 'Invalid learner'; end if;
 insert into public.ec_fee_invoices(org_id,student_id,title,amount_paise,due_on) values(o,u,trim(t),a,d) returning id into invoice;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),'issue','fee_invoice',invoice::text);
 return invoice;
end $$;
create function public.ec_issue_fee(o uuid,u uuid,t text,a integer,d date) returns uuid language sql security invoker set search_path='' as $$select educore_private.issue_fee(o,u,t,a,d)$$;
revoke all on function educore_private.issue_fee(uuid,uuid,text,integer,date),public.ec_issue_fee(uuid,uuid,text,integer,date) from public,anon,authenticated;
grant execute on function educore_private.issue_fee(uuid,uuid,text,integer,date),public.ec_issue_fee(uuid,uuid,text,integer,date) to authenticated;

-- Unified grade register: only actual graded records, no assumed scores or unanswered exams.
create function educore_private.grade_register(o uuid,b uuid default null) returns table(student_id uuid,student_name text,batch_id uuid,assessment text,kind text,score integer,max_score integer,recorded_at timestamptz) language sql stable security definer set search_path='' as $$
 select a.user_id,p.display_name,a.batch_id,e.title,'exam'::text,a.score,a.max_score,a.submitted_at
 from public.ec_exam_attempts a join public.ec_exams e on (e.org_id,e.batch_id,e.id)=(a.org_id,a.batch_id,a.exam_id)
 left join public.ec_profiles p on p.user_id=a.user_id
 where a.org_id=o and (b is null or a.batch_id=b) and a.submitted_at is not null and a.score is not null
 and (educore_private.can_manage_learning_batch(o,a.batch_id) or (a.user_id=auth.uid() and educore_private.has_role(o,array['student']::public.ec_role[])) or educore_private.verified_guardian(o,a.user_id))
 union all
 select a.user_id,p.display_name,a.batch_id,e.title,'assignment'::text,a.score,e.max_score,a.graded_at
 from public.ec_assignment_submissions a join public.ec_assignments e on (e.org_id,e.batch_id,e.id)=(a.org_id,a.batch_id,a.assignment_id)
 left join public.ec_profiles p on p.user_id=a.user_id
 where a.org_id=o and (b is null or a.batch_id=b) and a.graded_at is not null and a.score is not null
 and (educore_private.can_manage_learning_batch(o,a.batch_id) or (a.user_id=auth.uid() and educore_private.has_role(o,array['student']::public.ec_role[])) or educore_private.verified_guardian(o,a.user_id))
 order by 8 desc limit 1000
$$;
create function public.ec_grade_register(o uuid,b uuid default null) returns table(student_id uuid,student_name text,batch_id uuid,assessment text,kind text,score integer,max_score integer,recorded_at timestamptz) language sql stable security invoker set search_path='' as $$select * from educore_private.grade_register(o,b)$$;
revoke all on function educore_private.grade_register(uuid,uuid),public.ec_grade_register(uuid,uuid) from public,anon,authenticated;
grant execute on function educore_private.grade_register(uuid,uuid),public.ec_grade_register(uuid,uuid) to authenticated;

-- Actual institution announcements, not browser-local demo messages. Server-managed publishing.
create table public.ec_announcements(
 id uuid primary key default gen_random_uuid(),org_id uuid not null references public.ec_organizations(id),
 title text not null check(length(trim(title)) between 1 and 160), body text not null check(length(trim(body)) between 1 and 4000),
 published boolean not null default false,created_at timestamptz not null default now()
);
create index ec_announcements_org on public.ec_announcements(org_id,created_at desc);
alter table public.ec_announcements enable row level security;
revoke all on public.ec_announcements from public,anon,authenticated;
grant select,insert(org_id,title,body),update(published) on public.ec_announcements to authenticated;
create policy ec_announcement_read on public.ec_announcements for select to authenticated using((published and educore_private.is_member(org_id)) or educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_announcement_draft on public.ec_announcements for insert to authenticated with check(not published and educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_announcement_publish on public.ec_announcements for update to authenticated using(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[])) with check(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create trigger ec_announcement_audit after insert or update on public.ec_announcements for each row execute function educore_private.audit_academic_change();

-- Rate-limited, account-owned support tickets; only institution staff can resolve.
create table public.ec_tickets(
 id uuid primary key default gen_random_uuid(),org_id uuid not null references public.ec_organizations(id),user_id uuid not null,
 subject text not null check(length(trim(subject)) between 1 and 160),message text not null check(length(trim(message)) between 1 and 4000),
 status text not null default 'open' check(status in ('open','resolved')),resolution text check(length(resolution)<=4000),
 created_at timestamptz not null default now(),resolved_at timestamptz,
 foreign key(org_id,user_id) references public.ec_memberships(org_id,user_id)
);
create index ec_tickets_owner on public.ec_tickets(org_id,user_id,created_at desc);
create index ec_tickets_queue on public.ec_tickets(org_id,status,created_at desc);
alter table public.ec_tickets enable row level security;
revoke all on public.ec_tickets from public,anon,authenticated;
grant select on public.ec_tickets to authenticated;
create policy ec_ticket_read on public.ec_tickets for select to authenticated using((user_id=(select auth.uid()) and educore_private.is_member(org_id)) or educore_private.has_role(org_id,array['owner','admin','support']::public.ec_role[]));
create function educore_private.open_ticket(o uuid,t text,m text) returns uuid language plpgsql security definer set search_path='' as $$
declare x uuid;
begin
 if auth.uid() is null or not educore_private.is_member(o) then raise exception 'Access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,1841));
 if (select count(*) from public.ec_tickets where user_id=auth.uid() and created_at>now()-interval '1 hour')>=5 then raise exception 'Rate limit'; end if;
 insert into public.ec_tickets(org_id,user_id,subject,message) values(o,auth.uid(),trim(t),trim(m)) returning id into x;return x;
end $$;
create function educore_private.resolve_ticket(o uuid,x uuid,m text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not educore_private.has_role(o,array['owner','admin','support']::public.ec_role[]) or (auth.jwt()->>'aal') is distinct from 'aal2' or length(trim(m)) not between 1 and 4000 then return false;end if;
 update public.ec_tickets set status='resolved',resolution=trim(m),resolved_at=now() where org_id=o and id=x and status='open';
 if not found then return false;end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),'resolve','support_ticket',x::text);return true;
end $$;
create function public.ec_open_ticket(o uuid,t text,m text) returns uuid language sql security invoker set search_path='' as $$select educore_private.open_ticket(o,t,m)$$;
create function public.ec_resolve_ticket(o uuid,x uuid,m text) returns boolean language sql security invoker set search_path='' as $$select educore_private.resolve_ticket(o,x,m)$$;
revoke all on function educore_private.open_ticket(uuid,text,text),educore_private.resolve_ticket(uuid,uuid,text),public.ec_open_ticket(uuid,text,text),public.ec_resolve_ticket(uuid,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.open_ticket(uuid,text,text),educore_private.resolve_ticket(uuid,uuid,text),public.ec_open_ticket(uuid,text,text),public.ec_resolve_ticket(uuid,uuid,text) to authenticated;
commit;
