begin;
alter table public.ec_learning_activities add column body_document jsonb check(body_document is null or (jsonb_typeof(body_document)='object' and body_document->>'type'='doc' and octet_length(body_document::text)<=160000));
grant insert(body_document),update(body_document) on public.ec_learning_activities to authenticated;
commit;