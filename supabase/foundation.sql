-- EduCore identity and academic foundations. No production users or entitlements seeded.
begin;
create schema if not exists educore_private;
revoke all on schema educore_private from public, anon, authenticated;
grant usage on schema educore_private to authenticated;
create type public.ec_role as enum ('owner','admin','teacher','student','parent','finance','support','moderator');
create table public.ec_organizations(id uuid primary key default gen_random_uuid(), slug text unique not null check(slug ~ '^[a-z0-9-]{2,60}$'), name text not null check(length(name) between 1 and 150), created_at timestamptz not null default now());
create table public.ec_profiles(user_id uuid primary key references auth.users(id) on delete cascade, display_name text check(length(display_name)<=100), created_at timestamptz not null default now());
create table public.ec_memberships(org_id uuid references public.ec_organizations(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade, active boolean not null default true, created_at timestamptz not null default now(), primary key(org_id,user_id));
create table public.ec_roles(org_id uuid not null, user_id uuid not null, role public.ec_role not null, granted_at timestamptz not null default now(), primary key(org_id,user_id,role), foreign key(org_id,user_id) references public.ec_memberships(org_id,user_id) on delete cascade);
create table public.ec_courses(id uuid primary key default gen_random_uuid(), org_id uuid not null references public.ec_organizations(id), title text not null check(length(title) between 1 and 180), status text not null default 'draft' check(status in ('draft','published','archived')), created_at timestamptz not null default now(), unique(org_id,id));
create table public.ec_batches(id uuid primary key default gen_random_uuid(), org_id uuid not null, course_id uuid not null, title text not null check(length(title) between 1 and 180), status text not null default 'draft' check(status in ('draft','active','archived')), created_at timestamptz not null default now(), unique(org_id,id), foreign key(org_id,course_id) references public.ec_courses(org_id,id));
create table public.ec_teacher_assignments(org_id uuid not null, batch_id uuid not null, user_id uuid not null, primary key(org_id,batch_id,user_id), foreign key(org_id,batch_id) references public.ec_batches(org_id,id), foreign key(org_id,user_id) references public.ec_memberships(org_id,user_id));
create table public.ec_enrollments(org_id uuid not null, batch_id uuid not null, user_id uuid not null, status text not null default 'pending' check(status in ('pending','active','revoked','expired')), starts_at timestamptz not null default now(), ends_at timestamptz, check(ends_at is null or ends_at>starts_at), primary key(org_id,batch_id,user_id), foreign key(org_id,batch_id) references public.ec_batches(org_id,id), foreign key(org_id,user_id) references public.ec_memberships(org_id,user_id));
create table public.ec_guardian_links(org_id uuid not null, guardian_id uuid not null, student_id uuid not null, verified_at timestamptz, revoked_at timestamptz, check(guardian_id<>student_id), primary key(org_id,guardian_id,student_id), foreign key(org_id,guardian_id) references public.ec_memberships(org_id,user_id), foreign key(org_id,student_id) references public.ec_memberships(org_id,user_id));
create table public.ec_audit_events(id uuid primary key default gen_random_uuid(), org_id uuid not null references public.ec_organizations(id), actor_id uuid references auth.users(id) on delete set null, action text not null, subject_type text not null, subject_id text not null, created_at timestamptz not null default now());
create index ec_memberships_user on public.ec_memberships(user_id,org_id) where active;
create index ec_roles_user on public.ec_roles(user_id,org_id,role);
create index ec_batches_course on public.ec_batches(org_id,course_id);
create index ec_assignments_user on public.ec_teacher_assignments(user_id,org_id,batch_id);
create index ec_enrollments_user on public.ec_enrollments(user_id,org_id,batch_id);
create index ec_guardian_student on public.ec_guardian_links(student_id,org_id);
create index ec_audit_org_time on public.ec_audit_events(org_id,created_at desc);
-- Narrow, non-exposed predicates avoid recursive RLS. No caller-supplied user ID.
create function educore_private.is_member(o uuid) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.ec_memberships m where m.org_id=o and m.user_id=(select auth.uid()) and m.active)$$;
create function educore_private.has_role(o uuid, r public.ec_role[]) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.ec_roles a join public.ec_memberships m using(org_id,user_id) where a.org_id=o and a.user_id=(select auth.uid()) and m.active and a.role=any(r))$$;
create function educore_private.can_read_batch(o uuid,b uuid) returns boolean language sql stable security definer set search_path='' as $$
select educore_private.has_role(o,array['owner','admin']::public.ec_role[]) or
(educore_private.has_role(o,array['teacher']::public.ec_role[]) and exists(select 1 from public.ec_teacher_assignments a where a.org_id=o and a.batch_id=b and a.user_id=(select auth.uid()))) or
(educore_private.has_role(o,array['student']::public.ec_role[]) and exists(select 1 from public.ec_enrollments e join public.ec_batches bb on bb.org_id=e.org_id and bb.id=e.batch_id join public.ec_courses c on c.org_id=bb.org_id and c.id=bb.course_id where e.org_id=o and e.batch_id=b and e.user_id=(select auth.uid()) and e.status='active' and e.starts_at<=now() and (e.ends_at is null or e.ends_at>now()) and bb.status='active' and c.status='published'))$$;
create function educore_private.can_read_course(o uuid,c uuid) returns boolean language sql stable security definer set search_path='' as $$select educore_private.has_role(o,array['owner','admin']::public.ec_role[]) or exists(select 1 from public.ec_batches b where b.org_id=o and b.course_id=c and educore_private.can_read_batch(o,b.id))$$;
revoke all on all functions in schema educore_private from public,anon,authenticated;
grant execute on function educore_private.is_member(uuid), educore_private.has_role(uuid,public.ec_role[]),educore_private.can_read_batch(uuid,uuid),educore_private.can_read_course(uuid,uuid) to authenticated;
-- All browser access is read-only in foundation; writes will be added via audited commands.
do $$declare t text; begin foreach t in array array['ec_organizations','ec_profiles','ec_memberships','ec_roles','ec_courses','ec_batches','ec_teacher_assignments','ec_enrollments','ec_guardian_links','ec_audit_events'] loop execute format('alter table public.%I enable row level security',t);execute format('revoke all on public.%I from public,anon,authenticated',t);execute format('grant select on public.%I to authenticated',t);execute format('grant select,insert,update,delete on public.%I to service_role',t);end loop;end$$;
create policy ec_org_member on public.ec_organizations for select to authenticated using(educore_private.is_member(id));
create policy ec_profile_self on public.ec_profiles for select to authenticated using(user_id=(select auth.uid()));
create policy ec_membership_self on public.ec_memberships for select to authenticated using(user_id=(select auth.uid()) or educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_role_self on public.ec_roles for select to authenticated using((user_id=(select auth.uid()) and educore_private.is_member(org_id)) or educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_course_scope on public.ec_courses for select to authenticated using(educore_private.can_read_course(org_id,id));
create policy ec_batch_scope on public.ec_batches for select to authenticated using(educore_private.can_read_batch(org_id,id));
create policy ec_assignment_scope on public.ec_teacher_assignments for select to authenticated using((user_id=(select auth.uid()) and educore_private.has_role(org_id,array['teacher']::public.ec_role[])) or educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_enrollment_scope on public.ec_enrollments for select to authenticated using((user_id=(select auth.uid()) and educore_private.is_member(org_id)) or educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_guardian_scope on public.ec_guardian_links for select to authenticated using(((guardian_id=(select auth.uid()) or student_id=(select auth.uid())) and educore_private.is_member(org_id) and verified_at is not null and revoked_at is null) or educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_audit_admin on public.ec_audit_events for select to authenticated using(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create function educore_private.create_profile() returns trigger language plpgsql security definer set search_path='' as $$begin insert into public.ec_profiles(user_id) values(new.id) on conflict do nothing;return new;end$$;
revoke all on function educore_private.create_profile() from public,anon,authenticated;
create trigger ec_auth_profile after insert on auth.users for each row execute function educore_private.create_profile();
insert into public.ec_profiles(user_id) select id from auth.users on conflict do nothing;
insert into public.ec_organizations(slug,name) values('educore-dev','EduCore');
commit;
