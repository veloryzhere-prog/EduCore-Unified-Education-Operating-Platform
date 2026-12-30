begin;
-- Favorites contain references only, never copied resource contents or access grants.
create table public.ec_student_favorites (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check (kind in ('course','batch','enrolled','free-batch','note')),
 item_id uuid not null,
 created_at timestamptz not null default now(),
 primary key (user_id,kind,item_id)
);
create index ec_student_favorites_recent on public.ec_student_favorites(user_id,created_at desc);
alter table public.ec_student_favorites enable row level security;
revoke all on public.ec_student_favorites from public,anon,authenticated;
grant select,delete on public.ec_student_favorites to authenticated;
grant insert(kind,item_id) on public.ec_student_favorites to authenticated;
create policy ec_student_favorites_read on public.ec_student_favorites for select to authenticated using (user_id=(select auth.uid()));
create policy ec_student_favorites_insert on public.ec_student_favorites for insert to authenticated with check (user_id=(select auth.uid()));
create policy ec_student_favorites_delete on public.ec_student_favorites for delete to authenticated using (user_id=(select auth.uid()));
-- Reuse the existing practice bookmarks and allow flashcards without weakening item access.
create policy ec_practice_saved_flashcard_insert on public.ec_practice_saved for insert to authenticated
 with check (user_id=(select auth.uid()) and exists(select 1 from public.ec_practice_items i where i.id=item_id and i.kind='flashcard'));
commit;
