begin;
-- Personal notebook sync is private to one authenticated account. It is not shared
-- with teachers, parents, institutions or organization workspaces.
create table public.ec_personal_notes(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id uuid not null default gen_random_uuid(),
 title text not null check(length(title)<=120),
 subject text not null check(subject in ('General','Physics','Chemistry','Mathematics','Biology','Exam preparation')),
 body text not null default '' check(length(body)<=30000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 primary key(user_id,id)
);
create index ec_personal_notes_updated on public.ec_personal_notes(user_id,updated_at desc);
alter table public.ec_personal_notes enable row level security;
revoke all on public.ec_personal_notes from public,anon,authenticated;
grant select,insert,update,delete on public.ec_personal_notes to authenticated;
create policy ec_personal_notes_owner on public.ec_personal_notes for all to authenticated
 using(user_id=(select auth.uid()))
 with check(user_id=(select auth.uid()));
commit;
