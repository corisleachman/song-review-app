-- Removes sync packs and every sync link, event and contact setting.
-- Destructive: all sync pack data is lost. Deploy the previous app version first.
drop table if exists public.sync_pack_events;
drop table if exists public.sync_pack_links;
drop table if exists public.sync_packs;
drop table if exists public.workspace_sync_settings;
