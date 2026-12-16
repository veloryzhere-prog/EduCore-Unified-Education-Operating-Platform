-- Enforce MFA at the database boundary, not merely in the workspace UI.
begin;
create or replace function educore_private.has_role(o uuid,r public.ec_role[])
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from public.ec_roles a
  join public.ec_memberships m using(org_id,user_id)
  where a.org_id=o and a.user_id=(select auth.uid()) and m.active
    and a.role=any(r)
    and (a.role in ('student','parent') or (select auth.jwt()->>'aal')='aal2')
 )
$$;
revoke all on function educore_private.has_role(uuid,public.ec_role[]) from public,anon,authenticated;
grant execute on function educore_private.has_role(uuid,public.ec_role[]) to authenticated;
commit;
