-- B04: durable funnel events for contextual upgrade prompts and checkout.
-- Server-only: written by API routes with the service role. No anon or
-- authenticated access. Holds no song titles, file names, comments or emails.

create table if not exists public.plan_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in (
    'plan_limit_hit',
    'upgrade_prompt_shown',
    'upgrade_prompt_dismissed',
    'upgrade_prompt_selected',
    'checkout_started',
    'checkout_completed'
  )),
  context text not null check (char_length(context) <= 40),
  account_id uuid references public.accounts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  viewer_role text check (viewer_role in ('owner', 'member')),
  plan text check (plan in ('free', 'pro', 'studio')),
  target_plan text check (target_plan in ('pro', 'studio'))
);

create index if not exists plan_events_created_at on public.plan_events(created_at desc);
create index if not exists plan_events_account on public.plan_events(account_id, created_at desc);
create index if not exists plan_events_user on public.plan_events(user_id);

alter table public.plan_events enable row level security;
revoke all on table public.plan_events from public, anon, authenticated;
grant select, insert on table public.plan_events to service_role;
