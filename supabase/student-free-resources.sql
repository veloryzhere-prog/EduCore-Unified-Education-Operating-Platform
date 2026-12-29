-- D004: independent platform-owned, zero-cost class batches. No institutional role or payment privileges.
alter table public.ec_learner_preferences add column if not exists class_level smallint check (class_level between 1 and 12);

create table public.ec_free_resource_batches (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.ec_organizations(id),
 class_level smallint not null unique check (class_level between 1 and 12),
 title text not null default 'Free Resource' check (title = 'Free Resource'),
 price_paise integer not null default 0 check (price_paise = 0),
 published boolean not null default false,
 active boolean not null default true,
 starts_at timestamptz not null default now(),
 ends_at timestamptz check (ends_at > starts_at),
 created_at timestamptz not null default now()
);
create table public.ec_free_resource_enrollments (
 batch_id uuid not null references public.ec_free_resource_batches(id),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 enrolled_at timestamptz not null default now(),
 primary key (batch_id,user_id)
);
create index ec_free_resource_enrollments_user_idx on public.ec_free_resource_enrollments(user_id,batch_id);

create table public.ec_free_resource_items (
 id uuid primary key default gen_random_uuid(),
 batch_id uuid not null references public.ec_free_resource_batches(id),
 kind text not null check (kind in ('ncert','notes','questions','formulas','revision','pyqs','sample-papers','videos')),
 subject text not null check (length(trim(subject)) between 1 and 100),
 chapter text not null check (length(trim(chapter)) between 1 and 160),
 title text not null check (length(trim(title)) between 1 and 180),
 description text not null default '' check (length(description)<=4000),
 resource_url text not null check (length(resource_url)<=2000 and resource_url ~ '^https://[A-Za-z0-9.-]+/[^[:space:]]+$'),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create index ec_free_resource_items_batch_kind_idx on public.ec_free_resource_items(batch_id,kind,subject,chapter) where published;

create table public.ec_free_resource_bookmarks (
 item_id uuid not null references public.ec_free_resource_items(id) on delete cascade,
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key (item_id,user_id)
);
create index ec_free_resource_bookmarks_user_idx on public.ec_free_resource_bookmarks(user_id,item_id);

alter table public.ec_free_resource_batches enable row level security;
alter table public.ec_free_resource_enrollments enable row level security;
alter table public.ec_free_resource_items enable row level security;
alter table public.ec_free_resource_bookmarks enable row level security;

-- Revoke default privileges; allow only explicitly required operations.
revoke all on public.ec_free_resource_batches, public.ec_free_resource_enrollments, public.ec_free_resource_items, public.ec_free_resource_bookmarks from public, anon, authenticated;
grant select on public.ec_free_resource_batches, public.ec_free_resource_enrollments, public.ec_free_resource_items, public.ec_free_resource_bookmarks to authenticated;
grant insert(batch_id) on public.ec_free_resource_enrollments to authenticated;
grant insert(item_id), delete on public.ec_free_resource_bookmarks to authenticated;
grant all on public.ec_free_resource_batches, public.ec_free_resource_enrollments, public.ec_free_resource_items, public.ec_free_resource_bookmarks to service_role;

create policy ec_free_batch_read on public.ec_free_resource_batches for select to authenticated
 using (published and active and price_paise=0 and starts_at<=now() and (ends_at is null or ends_at>now()));
create policy ec_free_enrollment_read on public.ec_free_resource_enrollments for select to authenticated
 using (user_id=(select auth.uid()));
create policy ec_free_enrollment_create on public.ec_free_resource_enrollments for insert to authenticated
 with check (user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
  and exists(select 1 from public.ec_free_resource_batches b where b.id=batch_id and b.published and b.active and b.price_paise=0 and b.starts_at<=now() and (b.ends_at is null or b.ends_at>now())));
create policy ec_free_item_read on public.ec_free_resource_items for select to authenticated
 using (published and exists(select 1 from public.ec_free_resource_batches b where b.id=batch_id)
  and exists(select 1 from public.ec_free_resource_enrollments e where e.batch_id=ec_free_resource_items.batch_id and e.user_id=(select auth.uid())));
create policy ec_free_bookmark_read on public.ec_free_resource_bookmarks for select to authenticated
 using (user_id=(select auth.uid()));
create policy ec_free_bookmark_create on public.ec_free_resource_bookmarks for insert to authenticated
 with check (user_id=(select auth.uid()) and exists(select 1 from public.ec_free_resource_items i where i.id=item_id));
create policy ec_free_bookmark_delete on public.ec_free_resource_bookmarks for delete to authenticated
 using (user_id=(select auth.uid()));

-- The existing platform organization was verified by slug; do not assign a student role or membership.
do $$ begin
 if not exists(select 1 from public.ec_organizations where slug='educore-dev') then
  raise exception 'Configure the platform resource organization before seeding';
 end if;
end $$;
insert into public.ec_free_resource_batches(org_id,class_level,published)
select o.id,c,true from public.ec_organizations o cross join generate_series(1,12) c where o.slug='educore-dev';
-- Intentionally no resource items. Publish only owned/authorized content in the future.
