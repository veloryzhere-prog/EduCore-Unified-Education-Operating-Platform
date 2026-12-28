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
 v_day timestamptz:=date_trunc('day',v_now);
 v_minute timestamptz:=date_trunc('minute',v_now);
 v_daily integer;
 v_minutely integer;
begin
 if v_user is null then return false; end if;
 -- Serialize one account's quota decision so parallel requests cannot pass together.
 perform pg_advisory_xact_lock(hashtextextended(v_user::text,0));
 delete from public.ec_ai_study_usage
  where user_id=v_user and window_start<v_now-interval '2 days';
 select requests into v_daily from public.ec_ai_study_usage
  where user_id=v_user and bucket='day' and window_start=v_day;
 select requests into v_minutely from public.ec_ai_study_usage
  where user_id=v_user and bucket='minute' and window_start=v_minute;
 if coalesce(v_daily,0)>=60 or coalesce(v_minutely,0)>=4 then return false; end if;
 insert into public.ec_ai_study_usage(user_id,bucket,window_start,requests)
 values(v_user,'day',v_day,1)
 on conflict(user_id,bucket,window_start) do update
 set requests=public.ec_ai_study_usage.requests+1;
 insert into public.ec_ai_study_usage(user_id,bucket,window_start,requests)
 values(v_user,'minute',v_minute,1)
 on conflict(user_id,bucket,window_start) do update
 set requests=public.ec_ai_study_usage.requests+1;
 return true;
end;
$$;
revoke all on function public.ec_claim_ai_study_request() from public,anon,authenticated;
grant execute on function public.ec_claim_ai_study_request() to authenticated;
commit;
