-- D004 follow-up: existing preference table uses column-level write grants and owner-only RLS.
grant insert(class_level), update(class_level) on public.ec_learner_preferences to authenticated;
