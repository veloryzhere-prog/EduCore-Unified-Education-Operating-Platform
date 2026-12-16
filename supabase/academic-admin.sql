begin;
-- Narrow academic administration writes. The existing private role predicate requires MFA.
grant insert(org_id,title),update(title,status) on public.ec_courses to authenticated;
grant insert(org_id,course_id,title),update(title,status) on public.ec_batches to authenticated;
create policy ec_course_admin_insert on public.ec_courses for insert to authenticated with check (educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]) and status='draft');
create policy ec_course_admin_update on public.ec_courses for update to authenticated using (educore_private.has_role(org_id,array['owner','admin']::public.ec_role[])) with check (educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_batch_admin_insert on public.ec_batches for insert to authenticated with check (educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]) and status='draft');
create policy ec_batch_admin_update on public.ec_batches for update to authenticated using (educore_private.has_role(org_id,array['owner','admin']::public.ec_role[])) with check (educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create function educore_private.audit_academic_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id)
 values(new.org_id,auth.uid(),lower(tg_op),tg_table_name,new.id::text);
 return new;
end
$$;
revoke all on function educore_private.audit_academic_change() from public,anon,authenticated;
create trigger ec_course_audit after insert or update on public.ec_courses for each row execute function educore_private.audit_academic_change();
create trigger ec_batch_audit after insert or update on public.ec_batches for each row execute function educore_private.audit_academic_change();
commit;
