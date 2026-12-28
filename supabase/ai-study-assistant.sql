begin;
-- Per-user quota accounting for the optional generative tutor. Prompt text is never stored.
create table public.ec_ai_study_usage(
 user_id uuid not null references auth.users(id) on delete cascade,
 bucket text not null check(bucket in ('minute','day')),
 window_start timestamptz not null,
 requests integer not null default 1 check(requests between 1 and 60),
 primary key(user_id,bucket,window_start)
);
create index ec_ai_study_usage_window on public.ec_ai_study_usage(window_start);
alter table public.ec_ai_study_usage enable row level security;
revoke all on public.ec_ai_study_usage from public,anon,authenticated;

create or replace function public.ec_claim_ai_study_request()
returns boolean
language plpgsql
security definer
set search_path=pg_catalog,public,auth
as $$
declare
 v_user uuid:=auth.uid();
 v_now timestamptz:=clock_timestamp();
 v_requests integer;
begin
 if v_user is null then return false; end if;
 delete from public.ec_ai_study_usage where window_start<v_now-interval '2 days';
 insert into public.ec_ai_study_usage(user_id,bucket,window_start,requests)
 values(v_user,'day',date_trunc('day',v_now),1)
 on conflict(user_id,bucket,window_start) do update
 set requests=public.ec_ai_study_usage.requests+1
 where public.ec_ai_study_usage.requests<60
 returning requests into v_requests;
 if v_requests is null then return false; end if;
 insert into public.ec_ai_study_usage(user_id,bucket,window_start,requests)
 values(v_user,'minute',date_trunc('minute',v_now),1)
 on conflict(user_id,bucket,window_start) do update
 set requests=public.ec_ai_study_usage.requests+1
 where public.ec_ai_study_usage.requests<4
 returning requests into v_requests;
 if v_requests is null then return false; end if;
 return true;
end;
$$;
revoke all on function public.ec_claim_ai_study_request() from public,anon,authenticated;
grant execute on function public.ec_claim_ai_study_request() to authenticated;
commit;
