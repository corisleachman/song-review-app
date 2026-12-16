import 'server-only';

import { randomBytes } from 'node:crypto';
import { supabaseServer } from '@/lib/supabaseServer';
import { audioStoragePath, MEDIA_URL_TTL_SECONDS } from '@/lib/mediaDelivery';
import { artworkStoragePath } from '@/lib/artworkAccess';
import {
  SYNC_EVENT_DEDUPE_MINUTES,
  syncDownloadFileName,
} from '@/lib/syncPackCore.mjs';

export type SyncSlot = 'mix' | 'full_wav' | 'instrumental_wav';
export type SyncEvent = 'view' | 'play' | 'download';

export type SyncWriter = { name: string; share: number | null; pro: string; ipi: string };
export type SyncDetails = {
  artist?: string; bpm?: number; key?: string; genre?: string; mood?: string; vocals?: string;
  isrc?: string; release?: string; publishing?: string; master?: string; lyrics?: string; note?: string;
  explicit?: boolean; oneStop?: boolean; writers?: SyncWriter[];
};

export type SyncPackRow = {
  id: string; song_id: string; account_id: string; enabled: boolean; details: SyncDetails | null;
  full_wav_url: string | null; instrumental_wav_url: string | null; updated_at: string;
};
export type SyncLinkRow = { id: string; pack_id: string; label: string; token: string; enabled: boolean; created_at: string };

export function newSyncToken() {
  // 16 random bytes → 22 url-safe characters.
  return randomBytes(16).toString('base64url');
}

export async function readOwnerSong(songId: string, workspaceId: string) {
  const { data, error } = await supabaseServer
    .from('songs').select('id, title, account_id, image_url').eq('id', songId).maybeSingle();
  if (error) throw error;
  if (!data || data.account_id !== workspaceId) return null;
  return data as { id: string; title: string | null; account_id: string; image_url: string | null };
}

export async function latestFinalizedVersion(songId: string) {
  const { data, error } = await supabaseServer
    .from('song_versions')
    .select('id, version_number, label, file_path')
    .eq('song_id', songId)
    .not('upload_finalized_at', 'is', null)
    .order('version_number', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as { id: string; version_number: number | null; label: string | null; file_path: string | null } | null;
}

export async function resolveSyncContact(accountId: string) {
  const [{ data: settings, error: settingsError }, { data: owner, error: ownerError }] = await Promise.all([
    supabaseServer.from('workspace_sync_settings').select('contact_name, contact_email').eq('account_id', accountId).maybeSingle(),
    supabaseServer.from('account_members').select('user_id').eq('account_id', accountId).eq('role', 'owner').limit(1).maybeSingle(),
  ]);
  if (settingsError) throw settingsError;
  if (ownerError) throw ownerError;
  let ownerEmail: string | null = null;
  let ownerName: string | null = null;
  if (owner?.user_id) {
    const { data: profile, error } = await supabaseServer
      .from('profiles').select('email, display_name').eq('id', owner.user_id).maybeSingle();
    if (error) throw error;
    ownerEmail = profile?.email?.trim() || null;
    ownerName = profile?.display_name?.trim() || null;
  }
  const customEmail = settings?.contact_email?.trim() || null;
  const customName = settings?.contact_name?.trim() || null;
  return {
    name: customName || ownerName,
    email: customEmail || ownerEmail,
    customName,
    customEmail,
    ownerEmail,
    ownerName,
  };
}

// Counts one event of a kind per link and file per window, so a refresh
// doesn't inflate the numbers. Recording never blocks the visitor.
export async function recordSyncEvent(link: Pick<SyncLinkRow, 'id' | 'pack_id'>, event: SyncEvent, slot: SyncSlot | null) {
  try {
    const since = new Date(Date.now() - SYNC_EVENT_DEDUPE_MINUTES * 60_000).toISOString();
    let recent = supabaseServer.from('sync_pack_events').select('id')
      .eq('link_id', link.id).eq('event', event).gte('created_at', since).limit(1);
    recent = slot ? recent.eq('slot', slot) : recent.is('slot', null);
    const { data } = await recent.maybeSingle();
    if (data) return;
    await supabaseServer.from('sync_pack_events').insert({ link_id: link.id, pack_id: link.pack_id, event, slot });
  } catch {
    console.error('[sync-pack] could not record event', { event });
  }
}

// A link works only while both it and its pack are switched on.
export async function resolveSyncLink(token: string) {
  const { data: link, error } = await supabaseServer
    .from('sync_pack_links').select('id, pack_id, label, token, enabled, created_at').eq('token', token).maybeSingle();
  if (error) throw error;
  if (!link || !link.enabled) return null;
  const { data: pack, error: packError } = await supabaseServer
    .from('sync_packs')
    .select('id, song_id, account_id, enabled, details, full_wav_url, instrumental_wav_url, updated_at')
    .eq('id', link.pack_id).maybeSingle();
  if (packError) throw packError;
  if (!pack || !pack.enabled) return null;
  return { link: link as SyncLinkRow, pack: pack as SyncPackRow };
}

export async function signMixUrl(songId: string, songTitle: string | null, download: boolean) {
  const version = await latestFinalizedVersion(songId);
  const path = audioStoragePath(version?.file_path);
  if (!version || !path || !path.startsWith(`songs/${songId}/`)) return null;
  const extension = path.match(/\.([a-z0-9]{1,5})$/i)?.[1];
  const { data, error } = await supabaseServer.storage.from('song-files').createSignedUrl(
    path,
    MEDIA_URL_TTL_SECONDS,
    download ? { download: syncDownloadFileName(songTitle, 'Full mix', extension) } : undefined,
  );
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function signSongArtworkUrl(songId: string, imageUrl: string | null) {
  const path = artworkStoragePath('song', songId, imageUrl, process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
  if (!path) return null;
  const { data, error } = await supabaseServer.storage.from('song-images').createSignedUrl(path, MEDIA_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
