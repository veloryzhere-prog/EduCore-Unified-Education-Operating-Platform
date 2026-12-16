do $$declare u uuid:=gen_random_uuid();v uuid:=gen_random_uuid();t uuid;n int;begin begin
insert into auth.users(id,email) values(u,u||'@test.invalid'),(v,v||'@test.invalid');
perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','aal','aal1')::text,true);execute 'set local role authenticated';
insert into public.ec_study_tasks(title) values('Review Newton laws') returning id into t;
insert into public.ec_free_study_progress(lesson) values('forces');
update public.ec_study_tasks set done=true where id=t;
if not exists(select 1 from public.ec_study_tasks where id=t and done) then raise exception 'Task update failed';end if;
perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'role','authenticated','aal','aal1')::text,true);
select count(*) into n from public.ec_study_tasks where id=t;if n<>0 then raise exception 'Task leaked';end if;
select count(*) into n from public.ec_free_study_progress where user_id=u;if n<>0 then raise exception 'Progress leaked';end if;
update public.ec_study_tasks set done=false where id=t;get diagnostics n=row_count;if n<>0 then raise exception 'Cross-user update';end if;
execute 'reset role';raise exception using errcode='ZX001',message='rollback';
exception when sqlstate 'ZX001' then null;end;end$$;
select 'Personal study task and progress isolation passed' result;