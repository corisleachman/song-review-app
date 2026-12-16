-- Rollback for B04 plan_events. The app keeps working without the table:
-- events fall back to runtime logs only.
drop table if exists public.plan_events;
