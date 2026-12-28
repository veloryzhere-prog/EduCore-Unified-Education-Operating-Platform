do $$declare u uuid:=gen_random_uuid();v uuid:=gen_random_uuid();i integer;allowed boolean;begin
 begin
  insert into auth.users(id,email) values(u,u||'@test.invalid'),(v,v||'@test.invalid');
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','aal','aal1')::text,true);
  execute 'set local role authenticated';
  for i in 1..4 loop
   select public.ec_claim_ai_study_request() into allowed;
   if not allowed then raise exception 'Expected per-minute quota request % to pass',i;end if;
  end loop;
  select public.ec_claim_ai_study_request() into allowed;
  if allowed then raise exception 'Per-minute quota limit was not enforced';end if;
  execute 'reset role';
  select requests into i from public.ec_ai_study_usage where user_id=u and bucket='day';
  if i<>4 then raise exception 'Rejected minute request consumed daily quota';end if;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'role','authenticated','aal','aal1')::text,true);
  execute 'set local role authenticated';
  select public.ec_claim_ai_study_request() into allowed;
  if not allowed then raise exception 'Quota leaked across user accounts';end if;
  execute 'reset role';raise exception using errcode='ZX001',message='rollback';
 exception when sqlstate 'ZX001' then null;end;
end$$;
select 'AI tutor per-user request quota isolation passed' result;
