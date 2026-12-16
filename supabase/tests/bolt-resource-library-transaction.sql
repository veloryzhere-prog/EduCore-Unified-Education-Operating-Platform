do $t$ declare o uuid:=gen_random_uuid();a uuid:=gen_random_uuid();u uuid:=gen_random_uuid();r uuid;n int;begin begin
insert into auth.users(id,email) values(a,a||'@test.invalid'),(u,u||'@test.invalid');
insert into public.ec_organizations(id,slug,name) values(o,'test-'||o,'Resource test');
insert into public.ec_memberships(org_id,user_id) values(o,a);
insert into public.ec_roles(org_id,user_id,role) values(o,a,'owner');
perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated','aal','aal2')::text,true);execute 'set local role authenticated';
insert into public.ec_exam_resources(org_id,kind,title,subject,exam,class_level,resource_url) values(o,'notes','Test','Physics','JEE','11','https://example.invalid/notes.pdf') returning id into r;
execute 'reset role';execute 'set local role anon';select count(*) into n from public.ec_exam_resources where id=r;if n<>0 then raise exception 'draft exposed';end if;
execute 'reset role';execute 'set local role authenticated';update public.ec_exam_resources set published=true where id=r;
execute 'reset role';execute 'set local role anon';select count(*) into n from public.ec_exam_resources where id=r;if n<>1 then raise exception 'published missing';end if;
execute 'reset role';perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','aal','aal1')::text,true);execute 'set local role authenticated';
insert into public.ec_contact_messages(name,subject,message) values('Test','Question','Test only');
select count(*) into n from public.ec_contact_messages;if n<>0 then raise exception 'Contact privacy failed';end if;
update public.ec_exam_resources set published=false where id=r;get diagnostics n=row_count;if n<>0 then raise exception 'Unauthorized update';end if;
execute 'reset role';raise exception using errcode='ZX001',message='rollback';exception when sqlstate 'ZX001' then null;end;end $t$;select 'Resource publication and contact privacy passed' result;