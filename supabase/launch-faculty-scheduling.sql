begin;
alter table public.ec_class_sessions add column faculty_id uuid references auth.users(id);
create index ec_class_faculty_time on public.ec_class_sessions(faculty_id,starts_at,ends_at) where published and faculty_id is not null;
grant insert(faculty_id),update(faculty_id,starts_at,ends_at) on public.ec_class_sessions to authenticated;
create function educore_private.validate_faculty_schedule() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is not null and (auth.jwt()->>'aal' is distinct from 'aal2' or not educore_private.can_manage_learning_batch(new.org_id,new.batch_id)) then raise exception 'Schedule access denied';end if;
 if tg_op='UPDATE' and old.published and not new.published and new.faculty_id is not distinct from old.faculty_id then return new;end if;
 if auth.uid() is not null and new.published and new.faculty_id is null then raise exception 'Assign an instructor before publication';end if;
 if new.faculty_id is not null then
  if not exists(select 1 from public.ec_teacher_assignments a join public.ec_memberships m using(org_id,user_id) join public.ec_roles r using(org_id,user_id) where a.org_id=new.org_id and a.batch_id=new.batch_id and a.user_id=new.faculty_id and m.active and r.role='teacher') then raise exception 'Instructor unavailable for this batch';end if;
  if new.published then
   perform pg_advisory_xact_lock(hashtextextended(new.faculty_id::text,1946));
   if exists(select 1 from public.ec_class_sessions s where s.faculty_id=new.faculty_id and s.id<>new.id and s.published and s.starts_at<new.ends_at and s.ends_at>new.starts_at) then raise exception 'Instructor already has a published session in this interval';end if;
  end if;
 end if;
 return new;
end $$;
revoke all on function educore_private.validate_faculty_schedule() from public,anon,authenticated;
create trigger ec_faculty_schedule before insert or update of faculty_id,starts_at,ends_at,published on public.ec_class_sessions for each row execute function educore_private.validate_faculty_schedule();
create function educore_private.available_faculty(o uuid,b uuid) returns table(user_id uuid,display_name text) language sql stable security definer set search_path='' as $$
 select a.user_id,coalesce(nullif(p.display_name,''),'Instructor '||left(a.user_id::text,8)) from public.ec_teacher_assignments a join public.ec_memberships m using(org_id,user_id) join public.ec_roles r using(org_id,user_id) left join public.ec_profiles p on p.user_id=a.user_id where a.org_id=o and a.batch_id=b and m.active and r.role='teacher' and auth.uid() is not null and auth.jwt()->>'aal'='aal2' and educore_private.can_manage_learning_batch(o,b) order by 2,1
$$;
create function public.ec_available_faculty(o uuid,b uuid) returns table(user_id uuid,display_name text) language sql security invoker set search_path='' as $$select * from educore_private.available_faculty(o,b)$$;
revoke all on function educore_private.available_faculty(uuid,uuid),public.ec_available_faculty(uuid,uuid) from public,anon,authenticated;
grant execute on function educore_private.available_faculty(uuid,uuid),public.ec_available_faculty(uuid,uuid) to authenticated;
commit;
