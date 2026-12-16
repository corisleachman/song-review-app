-- Sync packs (phase 1): a private download page per song for music supervisors.
-- One pack per song, many named links (one per supervisor), and a small event
-- log so the owner can see views, plays and downloads per link.
--
-- Every read and write goes through server routes using the service role, which
-- check that the caller owns the workspace (owner only, like public sharing).
-- Client roles get no access at all: RLS on, no policies, no grants.

create table if not exists public.sync_packs (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null unique references public.songs(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  enabled boolean not null default false,
  details jsonb not null default '{}'::jsonb,
  full_wav_url text,
  instrumental_wav_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sync_packs_details_object check (jsonb_typeof(details) = 'object'),
  constraint sync_packs_details_size check (octet_length(details::text) <= 20000),
  constraint sync_packs_full_wav_url_https check (full_wav_url is null or (full_wav_url like 'https://%' and char_length(full_wav_url) <= 2048)),
  constraint sync_packs_instrumental_wav_url_https check (instrumental_wav_url is null or (instrumental_wav_url like 'https://%' and char_length(instrumental_wav_url) <= 2048))
);

create index if not exists idx_sync_packs_account on public.sync_packs (account_id);

create table if not exists public.sync_pack_links (
  id uuid primary key default gen_random_uuid(),
  pack_id uuid not null references public.sync_packs(id) on delete cascade,
  label text not null,
  token text not null unique,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  constraint sync_pack_links_label_length check (char_length(label) between 1 and 80),
  constraint sync_pack_links_token_format check (token ~ '^[A-Za-z0-9_-]{22}$')
);

create index if not exists idx_sync_pack_links_pack on public.sync_pack_links (pack_id, created_at);

create table if not exists public.sync_pack_events (
  id bigint generated always as identity primary key,
  link_id uuid not null references public.sync_pack_links(id) on delete cascade,
  pack_id uuid not null references public.sync_packs(id) on delete cascade,
  event text not null,
  slot text,
  created_at timestamptz not null default now(),
  constraint sync_pack_events_event check (event in ('view', 'play', 'download')),
  constraint sync_pack_events_slot check (slot is null or slot in ('mix', 'full_wav', 'instrumental_wav'))
);

create index if not exists idx_sync_pack_events_link on public.sync_pack_events (link_id, event, created_at desc);
create index if not exists idx_sync_pack_events_pack on public.sync_pack_events (pack_id, created_at desc);

-- The workspace's sync contact. Empty fields fall back to the owner's profile.
create table if not exists public.workspace_sync_settings (
  account_id uuid primary key references public.accounts(id) on delete cascade,
  contact_name text,
  contact_email text,
  updated_at timestamptz not null default now(),
  constraint workspace_sync_settings_name_length check (contact_name is null or char_length(contact_name) <= 80),
  constraint workspace_sync_settings_email_length check (contact_email is null or char_length(contact_email) <= 254)
);

alter table public.sync_packs enable row level security;
alter table public.sync_pack_links enable row level security;
alter table public.sync_pack_events enable row level security;
alter table public.workspace_sync_settings enable row level security;

revoke all on table public.sync_packs from anon, authenticated;
revoke all on table public.sync_pack_links from anon, authenticated;
revoke all on table public.sync_pack_events from anon, authenticated;
revoke all on table public.workspace_sync_settings from anon, authenticated;

comment on table public.sync_packs is
  'Sync pack per song: track details and pasted WAV links shown on /sync/[token]. Service-role access only.';
comment on table public.sync_pack_links is
  'Named, revocable links to a sync pack, one per recipient. The random token is the only public identifier.';
comment on table public.sync_pack_events is
  'Views, plays and downloads per sync link, deduplicated per 10 minutes in the app. No IP addresses stored.';
comment on table public.workspace_sync_settings is
  'Workspace-wide sync contact shown on every sync pack. Falls back to the owner profile when empty.';
