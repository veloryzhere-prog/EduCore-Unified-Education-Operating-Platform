do $t$ declare o uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); l uuid; n integer;begin begin
insert into auth.users(id,email) values(u,u||'@test.invalid'),(v,v||'@test.invalid');
insert into public.ec_organizations(id,slug,name) values(o,'test-'||o,'Catalog test');
insert into public.ec_courses(id,org_id,title,status) values(c,o,'Private course','draft');
insert into public.ec_memberships(org_id,user_id) values(o,v);
insert into public.ec_roles(org_id,user_id,role) values(o,v,'owner');
perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','aal','aal1')::text,true);execute 'set local role authenticated';
insert into public.ec_learner_preferences(user_id,goal) values(u,'jee');
begin insert into public.ec_learner_preferences(user_id,goal) values(v,'neet');raise exception 'Cross-account preference accepted';exception when insufficient_privilege then null;end;
begin insert into public.ec_catalog_listings(org_id,course_id,title,goal) values(o,c,'Unauthorized','jee');raise exception 'Unauthorized publication';exception when insufficient_privilege then null;end;
perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'role','authenticated','aal','aal2')::text,true);
insert into public.ec_catalog_listings(org_id,course_id,title,goal) values(o,c,'Public listing','jee') returning id into l;
select count(*) into n from public.ec_learner_preferences where user_id=u;if n<>0 then raise exception 'Other account leaked';end if;
execute 'reset role';execute 'set local role anon';select count(*) into n from public.ec_catalog_listings where id=l;if n<>0 then raise exception 'Draft listing exposed';end if;
execute 'reset role';execute 'set local role authenticated';update public.ec_catalog_listings set published=true where id=l;
execute 'reset role';execute 'set local role anon';select count(*) into n from public.ec_catalog_listings where id=l;if n<>1 then raise exception 'Public listing missing';end if;
execute 'reset role';raise exception using errcode='ZX001',message='rollback';exception when sqlstate 'ZX001' then null;end;end $t$;
select 'personal learner access and catalog permissions passed' as result;