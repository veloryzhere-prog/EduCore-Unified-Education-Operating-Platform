-- Additive institute operations. No users, permissions or sample records seeded.
begin;
create table public.ec_attendance(
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null, batch_id uuid not null, session_id uuid not null references public.ec_class_sessions(id),
 student_id uuid not null, status text not null check(status in ('present','absent','late','excused')),
 recorded_by uuid not null references auth.users(id), recorded_at timestamptz not null default now(),
 unique(session_id,student_id),
 foreign key(org_id,batch_id,student_id) references public.ec_enrollments(org_id,batch_id,user_id)
);
alter table public.ec_attendance enable row level security;
revoke all on public.ec_attendance from public,anon,authenticated;
create index ec_attendance_student on public.ec_attendance(org_id,student_id,recorded_at desc);
create trigger ec_attendance_audit after insert or update on public.ec_attendance for each row execute function educore_private.audit_academic_change();

create function educore_private.attendance_roster(o uuid,s uuid)
returns table(student_id uuid,display_name text,status text) language sql stable security definer set search_path='' as $$
select e.user_id,p.display_name,a.status
from public.ec_class_sessions c
join public.ec_enrollments e on e.org_id=c.org_id and e.batch_id=c.batch_id
join public.ec_memberships m on m.org_id=e.org_id and m.user_id=e.user_id and m.active
join public.ec_roles r on r.org_id=e.org_id and r.user_id=e.user_id and r.role='student'
left join public.ec_profiles p on p.user_id=e.user_id
left join public.ec_attendance a on a.session_id=c.id and a.student_id=e.user_id
where c.id=s and c.org_id=o and c.published and c.starts_at<=now()
and educore_private.can_manage_learning_batch(o,c.batch_id)
and e.status='active' and e.starts_at<=c.starts_at and (e.ends_at is null or e.ends_at>c.starts_at)
order by coalesce(p.display_name,''),e.user_id
$$;

create function educore_private.record_attendance(o uuid,s uuid,u uuid,v text)
returns boolean language plpgsql volatile security definer set search_path='' as $$
declare b uuid;
begin
 if auth.uid() is null or v is null or v not in ('present','absent','late','excused') then return false; end if;
 select c.batch_id into b from public.ec_class_sessions c where c.id=s and c.org_id=o and c.published and c.starts_at<=now() and educore_private.can_manage_learning_batch(o,c.batch_id);
 if b is null or not exists(select 1 from educore_private.attendance_roster(o,s) r where r.student_id=u) then return false; end if;
 insert into public.ec_attendance(org_id,batch_id,session_id,student_id,status,recorded_by)
 values(o,b,s,u,v,auth.uid())
 on conflict(session_id,student_id) do update set status=excluded.status,recorded_by=excluded.recorded_by,recorded_at=now()
 where ec_attendance.org_id=o and ec_attendance.batch_id=b;
 return found;
end $$;

create function educore_private.guardian_attendance(o uuid)
returns table(student_id uuid,session_title text,starts_at timestamptz,status text) language sql stable security definer set search_path='' as $$
select a.student_id,c.title,c.starts_at,a.status
from public.ec_guardian_links g
join public.ec_memberships m on m.org_id=g.org_id and m.user_id=g.student_id and m.active
join public.ec_roles r on r.org_id=g.org_id and r.user_id=g.student_id and r.role='student'
join public.ec_attendance a on a.org_id=g.org_id and a.student_id=g.student_id
join public.ec_class_sessions c on c.id=a.session_id and c.org_id=a.org_id and c.batch_id=a.batch_id and c.published
where g.org_id=o and g.guardian_id=auth.uid() and g.verified_at is not null and g.revoked_at is null
and educore_private.has_role(o,array['parent']::public.ec_role[])
order by c.starts_at desc limit 500
$$;

create function educore_private.set_guardian_link(o uuid,g uuid,u uuid,op text)
returns boolean language plpgsql volatile security definer set search_path='' as $$
begin
 if auth.uid() is null or not educore_private.has_role(o,array['owner','admin']::public.ec_role[]) or (auth.jwt()->>'aal') is distinct from 'aal2' or g=u or g is null or u is null then return false; end if;
 if op='verify' then
  if not exists(select 1 from public.ec_memberships m join public.ec_roles r using(org_id,user_id) where m.org_id=o and m.user_id=g and m.active and r.role='parent')
  or not exists(select 1 from public.ec_memberships m join public.ec_roles r using(org_id,user_id) where m.org_id=o and m.user_id=u and m.active and r.role='student') then return false; end if;
  insert into public.ec_guardian_links(org_id,guardian_id,student_id,verified_at,revoked_at) values(o,g,u,now(),null)
  on conflict(org_id,guardian_id,student_id) do update set verified_at=now(),revoked_at=null
  where ec_guardian_links.verified_at is null or ec_guardian_links.revoked_at is not null;
 elsif op='revoke' then
  update public.ec_guardian_links set revoked_at=now() where org_id=o and guardian_id=g and student_id=u and revoked_at is null and verified_at is not null;
 else return false; end if;
 if not found then return false; end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(o,auth.uid(),op,'guardian_link',g::text||':'||u::text);
 return true;
end $$;

create function public.ec_attendance_roster(o uuid,s uuid) returns table(student_id uuid,display_name text,status text) language sql stable security invoker set search_path='' as $$select * from educore_private.attendance_roster(o,s)$$;
create function public.ec_record_attendance(o uuid,s uuid,u uuid,v text) returns boolean language sql volatile security invoker set search_path='' as $$select educore_private.record_attendance(o,s,u,v)$$;
create function public.ec_guardian_attendance(o uuid) returns table(student_id uuid,session_title text,starts_at timestamptz,status text) language sql stable security invoker set search_path='' as $$select * from educore_private.guardian_attendance(o)$$;
create function public.ec_set_guardian_link(o uuid,g uuid,u uuid,op text) returns boolean language sql volatile security invoker set search_path='' as $$select educore_private.set_guardian_link(o,g,u,op)$$;
revoke all on function educore_private.attendance_roster(uuid,uuid),educore_private.record_attendance(uuid,uuid,uuid,text),educore_private.guardian_attendance(uuid),educore_private.set_guardian_link(uuid,uuid,uuid,text),public.ec_attendance_roster(uuid,uuid),public.ec_record_attendance(uuid,uuid,uuid,text),public.ec_guardian_attendance(uuid),public.ec_set_guardian_link(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function educore_private.attendance_roster(uuid,uuid),educore_private.record_attendance(uuid,uuid,uuid,text),educore_private.guardian_attendance(uuid),educore_private.set_guardian_link(uuid,uuid,uuid,text),public.ec_attendance_roster(uuid,uuid),public.ec_record_attendance(uuid,uuid,uuid,text),public.ec_guardian_attendance(uuid),public.ec_set_guardian_link(uuid,uuid,uuid,text) to authenticated;
commit;
