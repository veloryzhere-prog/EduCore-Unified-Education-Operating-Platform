-- Restrict direct invocation of the existing database event-trigger helper; preserve its trigger.
revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
