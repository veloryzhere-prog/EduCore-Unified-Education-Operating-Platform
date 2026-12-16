begin;
create table public.ec_batch_listings(
 id uuid primary key default gen_random_uuid(),org_id uuid not null,batch_id uuid not null,slug text not null unique check(length(slug) between 3 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),title text not null check(length(trim(title)) between 1 and 180),category text not null check(category in ('jee','neet','class-11','class-12')),description text not null default '' check(length(description)<=5000),price_paise integer not null default 0 check(price_paise between 0 and 100000000),starts_on date not null,valid_until date not null,syllabus text not null default '' check(length(syllabus)<=12000),published boolean not null default false,check(valid_until>=starts_on),unique(org_id,batch_id),foreign key(org_id,batch_id) references public.ec_batches(org_id,id));
alter table public.ec_batch_listings enable row level security;
revoke all on public.ec_batch_listings from public,anon,authenticated;
grant select on public.ec_batch_listings to anon,authenticated;
grant insert(org_id,batch_id,slug,title,category,description,price_paise,starts_on,valid_until,syllabus),update(published) on public.ec_batch_listings to authenticated;
create policy ec_batch_listing_public on public.ec_batch_listings for select to anon,authenticated using(published);
create policy ec_batch_listing_admin on public.ec_batch_listings for select to authenticated using(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_batch_listing_insert on public.ec_batch_listings for insert to authenticated with check(not published and educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create policy ec_batch_listing_publish on public.ec_batch_listings for update to authenticated using(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[])) with check(educore_private.has_role(org_id,array['owner','admin']::public.ec_role[]));
create trigger ec_batch_listing_audit after insert or update on public.ec_batch_listings for each row execute function educore_private.audit_academic_change();
alter table public.ec_exams add column negative_marks integer not null default 0 check(negative_marks between 0 and 10);
alter table public.ec_exam_attempts add column negative_marks integer not null default 0 check(negative_marks between 0 and 10);
grant insert(negative_marks) on public.ec_exams to authenticated;
create or replace function educore_private.start_exam(p_exam uuid) returns uuid language plpgsql security definer set search_path='' as $f$
declare e public.ec_exams%rowtype;a uuid;q jsonb;k jsonb;m integer;t timestamptz;
begin select * into e from public.ec_exams where id=p_exam for update;
if not found or not educore_private.is_learning_student(e.org_id,e.batch_id) then raise exception 'Access denied';end if;
select id into a from public.ec_exam_attempts where exam_id=e.id and user_id=auth.uid();if found then return a;end if;
t:=clock_timestamp();if not e.published or t<e.opens_at or t>=e.closes_at then raise exception 'Exam closed';end if;
select jsonb_agg(jsonb_build_object('id',x.id,'prompt',x.prompt,'options',x.options,'points',x.points) order by s.position),jsonb_object_agg(x.id::text,jsonb_build_object('correct',x.correct,'points',x.points)),sum(x.points)::int into q,k,m from public.ec_exam_slots s join public.ec_questions x on (s.org_id,s.batch_id,s.question_id)=(x.org_id,x.batch_id,x.id) where s.exam_id=e.id;
if q is null then raise exception 'No questions';end if;
insert into public.ec_exam_attempts(org_id,batch_id,exam_id,user_id,started_at,deadline,questions,max_score,negative_marks) values(e.org_id,e.batch_id,e.id,auth.uid(),t,least(e.closes_at,t+make_interval(mins=>e.duration_minutes)),q,m,e.negative_marks) returning id into a;
insert into educore_private.exam_keys values(a,k);return a;end$f$;
create or replace function educore_private.finish_exam_internal(p_attempt uuid) returns void language plpgsql set search_path='' as $f$
declare a public.ec_exam_attempts%rowtype;k jsonb;n integer;
begin select * into a from public.ec_exam_attempts where id=p_attempt for update;if not found or a.submitted_at is not null then return;end if;
select keys into strict k from educore_private.exam_keys where attempt_id=a.id;
select coalesce(sum(case when a.answers->>j.key is null then 0 when a.answers->>j.key=v->>'correct' then (v->>'points')::int else -a.negative_marks end),0)::int into n from jsonb_each(k) j(key,v);
update public.ec_exam_attempts set score=n,submitted_at=clock_timestamp() where id=a.id;end$f$;
create function educore_private.clear_exam_answer(p_attempt uuid,p_question uuid) returns void language plpgsql security definer set search_path='' as $f$
declare a public.ec_exam_attempts%rowtype;begin select * into a from public.ec_exam_attempts where id=p_attempt for update;
if not found or a.user_id<>auth.uid() or not educore_private.is_learning_student(a.org_id,a.batch_id) then raise exception 'Access denied';end if;
if a.submitted_at is not null or clock_timestamp()>=a.deadline then raise exception 'Attempt closed';end if;
if not exists(select 1 from jsonb_array_elements(a.questions) x where x->>'id'=p_question::text) then raise exception 'Invalid question';end if;
update public.ec_exam_attempts set answers=answers-p_question::text where id=a.id;end$f$;
revoke all on function educore_private.clear_exam_answer(uuid,uuid) from public,anon,authenticated;
grant execute on function educore_private.clear_exam_answer(uuid,uuid) to authenticated;
create function public.ec_clear_exam_answer(p_attempt uuid,p_question uuid) returns void language sql security invoker set search_path='' as $$select educore_private.clear_exam_answer(p_attempt,p_question)$$;
revoke all on function public.ec_clear_exam_answer(uuid,uuid) from public,anon,authenticated;grant execute on function public.ec_clear_exam_answer(uuid,uuid) to authenticated;
create function educore_private.exam_result(p_exam uuid) returns jsonb language plpgsql stable security definer set search_path='' as $f$
declare a public.ec_exam_attempts%rowtype;k jsonb;correct_count integer;answered_count integer;review jsonb;
begin select * into a from public.ec_exam_attempts where exam_id=p_exam and user_id=auth.uid() and submitted_at is not null;
if not found or not educore_private.is_learning_student(a.org_id,a.batch_id) then return null;end if;
select keys into strict k from educore_private.exam_keys where attempt_id=a.id;
select count(*) filter(where a.answers->>j.key=v->>'correct'),count(*) filter(where a.answers->>j.key is not null) into correct_count,answered_count from jsonb_each(k) j(key,v);
if exists(select 1 from public.ec_exams e where e.id=p_exam and e.closes_at<=now()) then select jsonb_object_agg(j.key,(v->>'correct')::int) into review from jsonb_each(k) j(key,v);end if;
return jsonb_build_object('score',a.score,'max_score',a.max_score,'correct',correct_count,'answered',answered_count,'total',jsonb_array_length(a.questions),'questions',a.questions,'answers',a.answers,'review',review,'negative_marks',a.negative_marks);end$f$;
revoke all on function educore_private.exam_result(uuid) from public,anon,authenticated;grant execute on function educore_private.exam_result(uuid) to authenticated;
create function public.ec_exam_result(p_exam uuid) returns jsonb language sql stable security invoker set search_path='' as $$select educore_private.exam_result(p_exam)$$;
revoke all on function public.ec_exam_result(uuid) from public,anon,authenticated;grant execute on function public.ec_exam_result(uuid) to authenticated;
commit;