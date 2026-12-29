-- Rollback-only integration proof. Run as the database owner on the intended test environment after both migrations.
begin;
select set_config('educore.test_a',gen_random_uuid()::text,true),set_config('educore.test_b',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,created_at,updated_at) values
(current_setting('educore.test_a')::uuid,'authenticated','authenticated','d004-a-'||current_setting('educore.test_a')||'@example.invalid',now(),now()),
(current_setting('educore.test_b')::uuid,'authenticated','authenticated','d004-b-'||current_setting('educore.test_b')||'@example.invalid',now(),now());
select set_config('educore.test_batch',(select id::text from public.ec_free_resource_batches where class_level=11),true);
select set_config('educore.test_disabled',(select id::text from public.ec_free_resource_batches where class_level=12),true);
select set_config('educore.test_item',gen_random_uuid()::text,true);
insert into public.ec_free_resource_items(id,batch_id,kind,subject,chapter,title,resource_url,published) values(current_setting('educore.test_item')::uuid,current_setting('educore.test_batch')::uuid,'notes','Testing','Testing','Transaction-only proof','https://example.invalid/test',true);
update public.ec_free_resource_batches set active=false where id=current_setting('educore.test_disabled')::uuid;
do $$ begin
 begin update public.ec_free_resource_batches set price_paise=100 where id=current_setting('educore.test_disabled')::uuid; raise exception 'nonzero price accepted'; exception when check_violation then null; end;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('educore.test_a'),true),set_config('request.jwt.claims',json_build_object('sub',current_setting('educore.test_a'),'role','authenticated','is_anonymous',false)::text,true);
do $$ begin
 if exists(select 1 from public.ec_free_resource_items where id=current_setting('educore.test_item')::uuid) then raise exception 'unenrolled resource exposed'; end if;
 insert into public.ec_free_resource_enrollments(batch_id) values(current_setting('educore.test_batch')::uuid);
 if not exists(select 1 from public.ec_free_resource_enrollments where batch_id=current_setting('educore.test_batch')::uuid and user_id=auth.uid()) then raise exception 'enrollment missing'; end if;
 if not exists(select 1 from public.ec_free_resource_items where id=current_setting('educore.test_item')::uuid) then raise exception 'enrolled resource inaccessible'; end if;
 insert into public.ec_free_resource_bookmarks(item_id) values(current_setting('educore.test_item')::uuid);
 if not exists(select 1 from public.ec_free_resource_bookmarks where item_id=current_setting('educore.test_item')::uuid) then raise exception 'bookmark missing'; end if;
 begin insert into public.ec_free_resource_enrollments(batch_id) values(current_setting('educore.test_batch')::uuid);raise exception 'duplicate allowed';exception when unique_violation then null;end;
 begin insert into public.ec_free_resource_enrollments(batch_id) values(current_setting('educore.test_disabled')::uuid);raise exception 'disabled batch allowed';exception when insufficient_privilege then null;end;
 begin insert into public.ec_free_resource_enrollments(batch_id) values(gen_random_uuid());raise exception 'arbitrary ID allowed';exception when insufficient_privilege then null;end;
 begin insert into public.ec_free_resource_enrollments(batch_id,user_id) values(current_setting('educore.test_batch')::uuid,current_setting('educore.test_b')::uuid);raise exception 'other user allowed';exception when insufficient_privilege then null;end;
 if exists(select 1 from public.ec_memberships where user_id=auth.uid()) then raise exception 'unexpected institution membership';end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('educore.test_b'),true),set_config('request.jwt.claims',json_build_object('sub',current_setting('educore.test_b'),'role','authenticated','is_anonymous',false)::text,true);
do $$ begin
 if exists(select 1 from public.ec_free_resource_enrollments where batch_id=current_setting('educore.test_batch')::uuid) then raise exception 'cross-user enrollment exposed'; end if;
 if exists(select 1 from public.ec_free_resource_items where id=current_setting('educore.test_item')::uuid) then raise exception 'cross-user item exposed'; end if;
 if exists(select 1 from public.ec_free_resource_bookmarks where item_id=current_setting('educore.test_item')::uuid) then raise exception 'cross-user bookmarks exposed'; end if;
end $$;
reset role;
rollback;

begin;
select set_config('educore.test_user',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,email,created_at,updated_at) values(current_setting('educore.test_user')::uuid,'authenticated','authenticated','d004-pref-'||current_setting('educore.test_user')||'@example.invalid',now(),now());
select set_config('educore.test_batch',(select id::text from public.ec_free_resource_batches where class_level=11),true);
select set_config('educore.test_expired',(select id::text from public.ec_free_resource_batches where class_level=12),true);
update public.ec_free_resource_batches set starts_at=now()-interval '2 days',ends_at=now()-interval '1 day' where id=current_setting('educore.test_expired')::uuid;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('educore.test_user'),true),set_config('request.jwt.claims',json_build_object('sub',current_setting('educore.test_user'),'role','authenticated','is_anonymous',false)::text,true);
do $$ begin
 insert into public.ec_learner_preferences(user_id,goal,class_level) values(auth.uid(),'jee',11);
 update public.ec_learner_preferences set class_level=12 where user_id=auth.uid();
 if not exists(select 1 from public.ec_learner_preferences where user_id=auth.uid() and class_level=12 and goal='jee') then raise exception 'class preference reset goal';end if;
 begin insert into public.ec_free_resource_enrollments(batch_id) values(current_setting('educore.test_expired')::uuid);raise exception 'expired batch allowed';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claims',json_build_object('sub',current_setting('educore.test_user'),'role','authenticated','is_anonymous',true)::text,true);
do $$ begin
 begin insert into public.ec_free_resource_enrollments(batch_id) values(current_setting('educore.test_batch')::uuid);raise exception 'anonymous auth account allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform 1 from public.ec_free_resource_batches;raise exception 'anonymous database access allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
