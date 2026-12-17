-- Cover foreign keys lacking a valid nonpartial left-prefix index. Non-destructive and repeatable.
do $$
declare r record; cols text; idx text;
begin
 for r in select c.conname,c.conrelid,c.conkey,n.nspname,t.relname from pg_constraint c join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace
 where c.contype='f' and n.nspname='public' and t.relname like 'ec_%'
 and not exists(select 1 from pg_index i where i.indrelid=c.conrelid and i.indisvalid and i.indpred is null and i.indnkeyatts>=cardinality(c.conkey) and
 (select array_agg(x::smallint order by ord) from unnest(i.indkey::smallint[]) with ordinality k(x,ord) where ord<=cardinality(c.conkey))=c.conkey)
 loop
 select string_agg(quote_ident(a.attname),', ' order by k.ord) into cols from unnest(r.conkey) with ordinality k(attnum,ord) join pg_attribute a on a.attrelid=r.conrelid and a.attnum=k.attnum;
 idx:='ec_fk_'||substr(md5(r.relname||r.conname),1,24);
 execute format('create index if not exists %I on %I.%I (%s)',idx,r.nspname,r.relname,cols);
 end loop;
end $$;
