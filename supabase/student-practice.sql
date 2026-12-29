-- D005: independent practice content belongs to D004's enrolled class batches.
-- No changes to institutional assessment, attempts, roles or payment tables.
create table public.ec_practice_items (
 id uuid primary key default gen_random_uuid(),
 batch_id uuid not null references public.ec_free_resource_batches(id),
 kind text not null check(kind in ('question','flashcard')),
 subject text not null check(length(trim(subject)) between 1 and 100),
 chapter text not null check(length(trim(chapter)) between 1 and 160),
 difficulty text not null default 'foundation' check(difficulty in ('foundation','standard','challenge')),
 prompt text not null check(length(trim(prompt)) between 1 and 4000),
 options text[] not null default '{}',
 back text,
 daily_on date,
 published boolean not null default false,
 created_at timestamptz not null default now(),
 check ((kind='question' and cardinality(options)=4 and array_ndims(options)=1 and array_lower(options,1)=1 and array_position(options,null) is null and back is null)
     or (kind='flashcard' and cardinality(options)=0 and length(trim(back)) between 1 and 4000 and back is not null and daily_on is null))
);
create index ec_practice_items_class_idx on public.ec_practice_items(batch_id,kind,subject,chapter) where published;
create table educore_private.ec_practice_keys (
 item_id uuid primary key references public.ec_practice_items(id) on delete cascade,
 correct_option smallint not null check(correct_option between 0 and 3),
 explanation text not null default '' check(length(explanation)<=4000)
);
alter table educore_private.ec_practice_keys enable row level security;
revoke all on educore_private.ec_practice_keys from public,anon,authenticated;
grant all on educore_private.ec_practice_keys to service_role;

create table public.ec_practice_responses (
 item_id uuid not null references public.ec_practice_items(id),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 selected_option smallint not null check(selected_option between 0 and 3),
 correct_option smallint not null check(correct_option between 0 and 3),
 correct boolean not null,
 explanation text not null,
 answered_at timestamptz not null default now(),
 primary key(item_id,user_id)
);
create index ec_practice_responses_user_idx on public.ec_practice_responses(user_id,item_id);
create table public.ec_practice_saved (
 item_id uuid not null references public.ec_practice_items(id) on delete cascade,
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(item_id,user_id)
);
create index ec_practice_saved_user_idx on public.ec_practice_saved(user_id,item_id);
create table public.ec_practice_reviewed (
 item_id uuid not null references public.ec_practice_items(id) on delete cascade,
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(item_id,user_id)
);
create index ec_practice_reviewed_user_idx on public.ec_practice_reviewed(user_id,item_id);
alter table public.ec_practice_items enable row level security;
alter table public.ec_practice_responses enable row level security;
alter table public.ec_practice_saved enable row level security;
alter table public.ec_practice_reviewed enable row level security;
revoke all on public.ec_practice_items,public.ec_practice_responses,public.ec_practice_saved,public.ec_practice_reviewed from public,anon,authenticated;
grant select on public.ec_practice_items,public.ec_practice_responses,public.ec_practice_saved,public.ec_practice_reviewed to authenticated;
grant insert(item_id,selected_option) on public.ec_practice_responses to authenticated;
grant insert(item_id),delete on public.ec_practice_saved,public.ec_practice_reviewed to authenticated;
grant all on public.ec_practice_items,public.ec_practice_responses,public.ec_practice_saved,public.ec_practice_reviewed to service_role;

create policy ec_practice_item_read on public.ec_practice_items for select to authenticated using (
 published and exists(select 1 from public.ec_free_resource_batches b where b.id=batch_id)
 and exists(select 1 from public.ec_free_resource_enrollments e where e.batch_id=ec_practice_items.batch_id and e.user_id=(select auth.uid()))
);
create policy ec_practice_response_read on public.ec_practice_responses for select to authenticated using(user_id=(select auth.uid()));
create policy ec_practice_response_insert on public.ec_practice_responses for insert to authenticated with check(
 user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
 and exists(select 1 from public.ec_practice_items i where i.id=item_id and i.kind='question')
);
create policy ec_practice_saved_read on public.ec_practice_saved for select to authenticated using(user_id=(select auth.uid()));
create policy ec_practice_saved_insert on public.ec_practice_saved for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.ec_practice_items i where i.id=item_id and i.kind='question'));
create policy ec_practice_saved_delete on public.ec_practice_saved for delete to authenticated using(user_id=(select auth.uid()));
create policy ec_practice_reviewed_read on public.ec_practice_reviewed for select to authenticated using(user_id=(select auth.uid()));
create policy ec_practice_reviewed_insert on public.ec_practice_reviewed for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.ec_practice_items i where i.id=item_id and i.kind='flashcard'));
create policy ec_practice_reviewed_delete on public.ec_practice_reviewed for delete to authenticated using(user_id=(select auth.uid()));

-- Private trigger is invoked only by INSERT; there is no public grading RPC and
-- the client has no write access to result, timestamp, identity or answer key.
create function educore_private.grade_practice_response() returns trigger
language plpgsql security definer set search_path='' as $$
declare key_row educore_private.ec_practice_keys%rowtype;
begin
 if auth.uid() is null or new.user_id<>auth.uid() or coalesce(auth.jwt()->>'is_anonymous','false')='true' then raise exception 'Practice access denied' using errcode='42501';end if;
 select k.* into key_row from educore_private.ec_practice_keys k
 join public.ec_practice_items i on i.id=k.item_id
 join public.ec_free_resource_batches b on b.id=i.batch_id
 join public.ec_free_resource_enrollments e on e.batch_id=b.id and e.user_id=auth.uid()
 where i.id=new.item_id and i.kind='question' and i.published and b.published and b.active and b.price_paise=0
 and b.starts_at<=now() and (b.ends_at is null or b.ends_at>now());
 if not found or new.selected_option not between 0 and 3 then raise exception 'Practice access denied' using errcode='42501';end if;
 new.correct_option=key_row.correct_option;
 new.correct=new.selected_option=key_row.correct_option;
 new.explanation=key_row.explanation;
 new.answered_at=now();
 return new;
end $$;
revoke all on function educore_private.grade_practice_response() from public,anon,authenticated;
create trigger ec_grade_practice_response before insert on public.ec_practice_responses for each row execute function educore_private.grade_practice_response();
-- No sample questions, decks or keys are inserted.
