begin;
-- Only an existing MFA-verified owner may manage non-owner access.
grant insert(org_id,user_id),update(active) on public.ec_memberships to authenticated;
grant insert(org_id,user_id,role),delete on public.ec_roles to authenticated;
create policy ec_membership_owner_insert on public.ec_memberships for insert to authenticated
with check (educore_private.has_role(org_id,array['owner']::public.ec_role[]) and active and user_id<>(select auth.uid()));
create policy ec_membership_owner_update on public.ec_memberships for update to authenticated
using (educore_private.has_role(org_id,array['owner']::public.ec_role[]) and user_id<>(select auth.uid()) and not exists(select 1 from public.ec_roles r where r.org_id=ec_memberships.org_id and r.user_id=ec_memberships.user_id and r.role='owner'))
with check (educore_private.has_role(org_id,array['owner']::public.ec_role[]) and user_id<>(select auth.uid()) and not exists(select 1 from public.ec_roles r where r.org_id=ec_memberships.org_id and r.user_id=ec_memberships.user_id and r.role='owner'));
create policy ec_role_owner_insert on public.ec_roles for insert to authenticated
with check (educore_private.has_role(org_id,array['owner']::public.ec_role[]) and role<>'owner' and user_id<>(select auth.uid()) and exists(select 1 from public.ec_memberships m where m.org_id=ec_roles.org_id and m.user_id=ec_roles.user_id and m.active));
create policy ec_role_owner_delete on public.ec_roles for delete to authenticated
using (educore_private.has_role(org_id,array['owner']::public.ec_role[]) and role<>'owner' and user_id<>(select auth.uid()));
-- Transactional command, deliberately SECURITY INVOKER. RLS continues to apply.
create function public.ec_grant_member_role(p_org uuid,p_user uuid,p_role public.ec_role)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if not educore_private.has_role(p_org,array['owner']::public.ec_role[]) or p_user=(select auth.uid()) or p_role='owner' then raise exception 'Not authorized' using errcode='42501';end if;
 insert into public.ec_memberships(org_id,user_id) values(p_org,p_user) on conflict(org_id,user_id) do nothing;
 if not exists(select 1 from public.ec_memberships where org_id=p_org and user_id=p_user and active) then raise exception 'Membership is inactive' using errcode='42501';end if;
 insert into public.ec_roles(org_id,user_id,role) values(p_org,p_user,p_role) on conflict(org_id,user_id,role) do nothing;
end
$$;
revoke all on function public.ec_grant_member_role(uuid,uuid,public.ec_role) from public,anon,authenticated;
grant execute on function public.ec_grant_member_role(uuid,uuid,public.ec_role) to authenticated;
create function educore_private.audit_access_change() returns trigger language plpgsql security definer set search_path='' as $$
declare r record; action_name text;
begin
 if tg_op='DELETE' then r:=old;else r:=new;end if;
 action_name:=lower(tg_op);
 if tg_table_name='ec_roles' then action_name:=action_name||':'||r.role::text;
 elsif tg_op='UPDATE' then action_name:=case when r.active then 'reactivate' else 'suspend' end;
 end if;
 insert into public.ec_audit_events(org_id,actor_id,action,subject_type,subject_id) values(r.org_id,auth.uid(),action_name,tg_table_name,r.user_id::text);
 if tg_op='DELETE' then return old;else return new;end if;
end
$$;
revoke all on function educore_private.audit_access_change() from public,anon,authenticated;
create trigger ec_membership_audit after insert or update on public.ec_memberships for each row execute function educore_private.audit_access_change();
create trigger ec_role_audit after insert or delete on public.ec_roles for each row execute function educore_private.audit_access_change();
commit;
