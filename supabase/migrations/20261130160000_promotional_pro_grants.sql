-- B06: owner-granted six-month promotional Pro for Free beta workspaces.
-- Server-only: no anon/authenticated access to the table or functions.

create table public.promotional_grants (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  granted_by_user_id uuid references auth.users(id) on delete set null,
  plan text not null default 'pro' check (plan = 'pro'),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active', 'expired')),
  ended_at timestamptz,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at)
);

-- One active grant per workspace, so repeated clicks can't stack or extend.
create unique index promotional_grants_one_active
  on public.promotional_grants(account_id) where status = 'active';
create index promotional_grants_due on public.promotional_grants(expires_at) where status = 'active';
create index promotional_grants_recipient on public.promotional_grants(recipient_user_id);
create index promotional_grants_granted_by on public.promotional_grants(granted_by_user_id);

alter table public.promotional_grants enable row level security;
revoke all on table public.promotional_grants from public, anon, authenticated;
grant select, insert, update on table public.promotional_grants to service_role;

-- Grant six months of Pro to one Free workspace that the recipient owns.
-- Idempotent: an existing active grant is returned unchanged (was_created false).
create or replace function public.grant_promotional_pro(
  p_account_id uuid,
  p_recipient_user_id uuid,
  p_granted_by_user_id uuid
)
returns table(grant_id uuid, starts_at timestamptz, expires_at timestamptz, was_created boolean)
language plpgsql volatile security invoker set search_path = ''
as $$
declare
  v_account record;
  v_grant public.promotional_grants%rowtype;
begin
  select a.id, a.plan, a.stripe_subscription_id
    into v_account
    from public.accounts a
   where a.id = p_account_id
   for update;
  if not found then
    raise exception 'workspace_not_found' using errcode = 'P0002';
  end if;

  select g.* into v_grant
    from public.promotional_grants g
   where g.account_id = p_account_id and g.status = 'active';
  if found then
    return query select v_grant.id, v_grant.starts_at, v_grant.expires_at, false;
    return;
  end if;

  if coalesce(v_account.plan, 'free') <> 'free' or v_account.stripe_subscription_id is not null then
    raise exception 'workspace_not_eligible' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.account_members m
     where m.account_id = p_account_id and m.user_id = p_recipient_user_id and m.role = 'owner'
  ) then
    raise exception 'recipient_not_owner' using errcode = 'P0001';
  end if;

  insert into public.promotional_grants (account_id, recipient_user_id, granted_by_user_id, starts_at, expires_at)
  values (p_account_id, p_recipient_user_id, p_granted_by_user_id, now(), now() + interval '6 months')
  returning * into v_grant;

  update public.accounts set plan = 'pro', updated_at = now() where id = p_account_id;

  return query select v_grant.id, v_grant.starts_at, v_grant.expires_at, true;
end;
$$;

-- End grants whose six months are up. Workspaces with a paid Stripe
-- subscription keep their paid plan; the rest return to Free (data is kept).
create or replace function public.expire_promotional_grants()
returns integer
language plpgsql volatile security invoker set search_path = ''
as $$
declare
  v_count integer;
begin
  with due as (
    update public.promotional_grants
       set status = 'expired', ended_at = now()
     where status = 'active' and expires_at <= now()
    returning account_id
  ), downgraded as (
    update public.accounts a
       set plan = 'free', updated_at = now()
      from due
     where a.id = due.account_id and a.stripe_subscription_id is null and a.plan = 'pro'
    returning a.id
  )
  select count(*) into v_count from due;
  return v_count;
end;
$$;

-- Called after a Stripe subscription ends: a workspace still inside its
-- promotional period goes back to Pro instead of Free.
create or replace function public.restore_promotional_plan(p_account_id uuid)
returns boolean
language plpgsql volatile security invoker set search_path = ''
as $$
begin
  update public.accounts a
     set plan = 'pro', updated_at = now()
   where a.id = p_account_id
     and a.plan = 'free'
     and a.stripe_subscription_id is null
     and exists (
       select 1 from public.promotional_grants g
        where g.account_id = p_account_id and g.status = 'active' and g.expires_at > now()
     );
  return found;
end;
$$;

revoke all on function public.grant_promotional_pro(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.expire_promotional_grants() from public, anon, authenticated;
revoke all on function public.restore_promotional_plan(uuid) from public, anon, authenticated;
grant execute on function public.grant_promotional_pro(uuid, uuid, uuid) to service_role;
grant execute on function public.expire_promotional_grants() to service_role;
grant execute on function public.restore_promotional_plan(uuid) to service_role;

-- Run expiry daily at 03:17 UTC.
create extension if not exists pg_cron;
select cron.schedule('expire-promotional-grants', '17 3 * * *', 'select public.expire_promotional_grants()');
