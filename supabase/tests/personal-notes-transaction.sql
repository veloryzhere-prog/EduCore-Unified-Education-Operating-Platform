do $$declare u uuid:=gen_random_uuid();v uuid:=gen_random_uuid();n uuid:=gen_random_uuid();c int;begin
 begin
  insert into auth.users(id,email) values(u,u||'@test.invalid'),(v,v||'@test.invalid');
  perform set_config('request.jwt.claims',jsonb_build_object('sub',u,'role','authenticated','aal','aal1')::text,true);
  execute 'set local role authenticated';
  insert into public.ec_personal_notes(user_id,id,title,subject,body) values(u,n,'Newton laws','Physics','Force changes motion.');
  select count(*) into c from public.ec_personal_notes where id=n;if c<>1 then raise exception 'Owner cannot read personal note';end if;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v,'role','authenticated','aal','aal1')::text,true);
  select count(*) into c from public.ec_personal_notes where id=n;if c<>0 then raise exception 'Personal note leaked to another user';end if;
  update public.ec_personal_notes set title='Tampered' where id=n;get diagnostics c=row_count;if c<>0 then raise exception 'Cross-user update succeeded';end if;
  delete from public.ec_personal_notes where id=n;get diagnostics c=row_count;if c<>0 then raise exception 'Cross-user delete succeeded';end if;
  execute 'reset role';raise exception using errcode='ZX001',message='rollback';
 exception when sqlstate 'ZX001' then null;end;
end$$;
select 'Personal notebook row-level isolation passed' result;
