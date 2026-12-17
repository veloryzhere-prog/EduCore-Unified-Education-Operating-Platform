begin;
-- Conversation pairs exist only while a verified guardian and assigned teacher share an active learner enrollment.
create function educore_private.parent_teacher_pairs(o uuid)
returns table(guardian_id uuid,teacher_id uuid,student_id uuid,guardian_name text,teacher_name text,student_name text)
language sql stable security definer set search_path='' as $$
 select distinct g.guardian_id,ta.user_id,g.student_id,gp.display_name,tp.display_name,sp.display_name
 from public.ec_guardian_links g
 join public.ec_memberships gm on gm.org_id=g.org_id and gm.user_id=g.guardian_id and gm.active
 join public.ec_roles gr on gr.org_id=g.org_id and gr.user_id=g.guardian_id and gr.role='parent'
 join public.ec_memberships sm on sm.org_id=g.org_id and sm.user_id=g.student_id and sm.active
 join public.ec_roles sr on sr.org_id=g.org_id and sr.user_id=g.student_id and sr.role='student'
 join public.ec_enrollments e on e.org_id=g.org_id and e.user_id=g.student_id and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>now())
 join public.ec_batches b on b.org_id=e.org_id and b.id=e.batch_id and b.status='active'
 join public.ec_teacher_assignments ta on ta.org_id=e.org_id and ta.batch_id=e.batch_id
 join public.ec_memberships tm on tm.org_id=ta.org_id and tm.user_id=ta.user_id and tm.active
 join public.ec_roles tr on tr.org_id=ta.org_id and tr.user_id=ta.user_id and tr.role='teacher'
 left join public.ec_profiles gp on gp.user_id=g.guardian_id left join public.ec_profiles tp on tp.user_id=ta.user_id left join public.ec_profiles sp on sp.user_id=g.student_id
 where g.org_id=o and g.verified_at is not null and g.revoked_at is null and g.guardian_id<>ta.user_id
 and ((g.guardian_id=auth.uid() and educore_private.has_role(o,array['parent']::public.ec_role[])) or (ta.user_id=auth.uid() and educore_private.has_role(o,array['teacher']::public.ec_role[])))
$$;
create function public.ec_parent_teacher_pairs(o uuid)
returns table(guardian_id uuid,teacher_id uuid,student_id uuid,guardian_name text,teacher_name text,student_name text)
language sql stable security invoker set search_path='' as $$select * from educore_private.parent_teacher_pairs(o)$$;
revoke all on function educore_private.parent_teacher_pairs(uuid),public.ec_parent_teacher_pairs(uuid) from public,anon,authenticated;
grant execute on function educore_private.parent_teacher_pairs(uuid),public.ec_parent_teacher_pairs(uuid) to authenticated;
create table public.ec_parent_teacher_messages(
 id uuid primary key default gen_random_uuid(),org_id uuid not null,guardian_id uuid not null,teacher_id uuid not null,student_id uuid not null,sender_id uuid not null,
 body text not null check(length(trim(body)) between 1 and 3000),created_at timestamptz not null default now(),
 check(sender_id in (guardian_id,teacher_id)),foreign key(org_id,guardian_id) references public.ec_memberships(org_id,user_id),foreign key(org_id,teacher_id) references public.ec_memberships(org_id,user_id),foreign key(org_id,student_id) references public.ec_memberships(org_id,user_id),foreign key(org_id,sender_id) references public.ec_memberships(org_id,user_id)
);
create index ec_pt_messages_guardian on public.ec_parent_teacher_messages(org_id,guardian_id,created_at desc);
create index ec_pt_messages_teacher on public.ec_parent_teacher_messages(org_id,teacher_id,created_at desc);
create index ec_pt_messages_student on public.ec_parent_teacher_messages(org_id,student_id);
create index ec_pt_messages_sender on public.ec_parent_teacher_messages(org_id,sender_id,created_at desc);
alter table public.ec_parent_teacher_messages enable row level security;
revoke all on public.ec_parent_teacher_messages from public,anon,authenticated;
grant select on public.ec_parent_teacher_messages to authenticated;
create policy ec_pt_read on public.ec_parent_teacher_messages for select to authenticated using(
 exists(select 1 from educore_private.parent_teacher_pairs(org_id) p where p.guardian_id=ec_parent_teacher_messages.guardian_id and p.teacher_id=ec_parent_teacher_messages.teacher_id and p.student_id=ec_parent_teacher_messages.student_id)
);
create function educore_private.send_parent_teacher(o uuid,g uuid,t uuid,u uuid,m text) returns uuid language plpgsql security definer set search_path='' as $$
declare x uuid;
begin
 if auth.uid() is null or not exists(select 1 from educore_private.parent_teacher_pairs(o) p where p.guardian_id=g and p.teacher_id=t and p.student_id=u) then raise exception 'Access denied';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,1842));
 if (select count(*) from public.ec_parent_teacher_messages where sender_id=auth.uid() and created_at>now()-interval '1 hour')>=15 then raise exception 'Rate limit';end if;
 insert into public.ec_parent_teacher_messages(org_id,guardian_id,teacher_id,student_id,sender_id,body) values(o,g,t,u,auth.uid(),trim(m)) returning id into x;return x;
end $$;
create function public.ec_send_parent_teacher(o uuid,g uuid,t uuid,u uuid,m text) returns uuid language sql security invoker set search_path='' as $$select educore_private.send_parent_teacher(o,g,t,u,m)$$;
revoke all on function educore_private.send_parent_teacher(uuid,uuid,uuid,uuid,text),public.ec_send_parent_teacher(uuid,uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.send_parent_teacher(uuid,uuid,uuid,uuid,text) to authenticated;

create function educore_private.cancel_fee(o uuid,x uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not educore_private.has_role(o,array['owner','admin','finance']::public.ec_role[]) or (auth.jwt()->>'aal') is distinct from 'aal2' then return false;end if;
 update public.ec_fee_invoices set status='cancelled' where org_id=o and id=x and status='open';
 if not found then return false;end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),'cancel','fee_invoice',x::text);return true;
end $$;
create function public.ec_cancel_fee(o uuid,x uuid) returns boolean language sql security invoker set search_path='' as $$select educore_private.cancel_fee(o,x)$$;
revoke all on function educore_private.cancel_fee(uuid,uuid),public.ec_cancel_fee(uuid,uuid) from public,anon,authenticated;
grant execute on function educore_private.cancel_fee(uuid,uuid),public.ec_cancel_fee(uuid,uuid) to authenticated;
commit;
