begin;
create function public.ec_reorder_sections(p_org uuid,p_batch uuid,p_ids uuid[]) returns void language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if not educore_private.can_manage_learning_batch(p_org,p_batch) then raise exception 'Access denied';end if;
 if p_ids is null or cardinality(p_ids) not between 1 and 200 or array_position(p_ids,null) is not null or (select count(distinct x) from unnest(p_ids) x)<>cardinality(p_ids) then raise exception 'Invalid section order';end if;
 perform 1 from public.ec_learning_sections where org_id=p_org and batch_id=p_batch order by id for update;
 select count(*) into n from public.ec_learning_sections where org_id=p_org and batch_id=p_batch;
 if n<>cardinality(p_ids) or exists(select 1 from unnest(p_ids) x where not exists(select 1 from public.ec_learning_sections s where s.org_id=p_org and s.batch_id=p_batch and s.id=x)) then raise exception 'Section list changed';end if;
 update public.ec_learning_sections s set position=(p.ord-1)::integer from unnest(p_ids) with ordinality p(id,ord) where s.id=p.id and s.org_id=p_org and s.batch_id=p_batch;
 get diagnostics n=row_count;
 if n<>cardinality(p_ids) then raise exception 'Section update incomplete';end if;
end$$;
revoke all on function public.ec_reorder_sections(uuid,uuid,uuid[]) from public,anon,authenticated;
grant execute on function public.ec_reorder_sections(uuid,uuid,uuid[]) to authenticated;
commit;