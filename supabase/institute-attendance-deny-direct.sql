-- Explicit deny policy; attendance is only available through role-scoped RPCs.
begin;
create policy ec_attendance_no_direct on public.ec_attendance as restrictive for all to authenticated using(false) with check(false);
commit;