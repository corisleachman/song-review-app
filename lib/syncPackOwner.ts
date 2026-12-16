import 'server-only';

import { NextResponse } from 'next/server';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { supabaseServer } from '@/lib/supabaseServer';
import { latestFinalizedVersion, readOwnerSong, resolveSyncContact, type SyncLinkRow, type SyncPackRow } from '@/lib/syncPack';
import { withVersionDisplayName } from '@/lib/versionDisplay';

const PACK_COLUMNS = 'id, song_id, account_id, enabled, details, full_wav_url, instrumental_wav_url, updated_at';

// Sync packs share private work outside the workspace, so like public sharing
// they are owner-only (PERMISSIONS_MODEL.md).
export async function requireOwnerSong(songId: string) {
  const resolved = await resolveCanonicalIdentity();
  if (!resolved) return { error: NextResponse.json({ error: 'Unauthorised' }, { status: 401 }) };
  const song = await readOwnerSong(songId, resolved.identity.workspaceId);
  if (!song) return { error: NextResponse.json({ error: 'Not found' }, { status: 404 }) };
  if (resolved.identity.membershipRole !== 'owner') {
    return { error: NextResponse.json({ error: 'Only the workspace owner can manage sync packs.' }, { status: 403 }) };
  }
  return { song, resolved };
}

export async function buildSyncPackPayload(song: { id: string; title: string | null; account_id: string }) {
  const [{ data: pack, error: packError }, version, contact] = await Promise.all([
    supabaseServer.from('sync_packs').select(PACK_COLUMNS).eq('song_id', song.id).maybeSingle(),
    latestFinalizedVersion(song.id),
    resolveSyncContact(song.account_id),
  ]);
  if (packError) throw packError;

  let links: Array<SyncLinkRow & { views: number; plays: number; downloads: number }> = [];
  let activity: Array<{ label: string; event: string; slot: string | null; at: string }> = [];
  if (pack) {
    const [{ data: linkRows, error: linksError }, { data: events, error: eventsError }] = await Promise.all([
      supabaseServer.from('sync_pack_links').select('id, pack_id, label, token, enabled, created_at')
        .eq('pack_id', pack.id).order('created_at', { ascending: true }),
      supabaseServer.from('sync_pack_events').select('link_id, event, slot, created_at')
        .eq('pack_id', pack.id).order('created_at', { ascending: false }).limit(2000),
    ]);
    if (linksError) throw linksError;
    if (eventsError) throw eventsError;
    const labelById = new Map((linkRows ?? []).map(link => [link.id, link.label]));
    links = (linkRows ?? []).map(link => {
      const own = (events ?? []).filter(event => event.link_id === link.id);
      return {
        ...link,
        views: own.filter(event => event.event === 'view').length,
        plays: own.filter(event => event.event === 'play').length,
        downloads: own.filter(event => event.event === 'download').length,
      };
    });
    activity = (events ?? []).filter(event => event.event !== 'view').slice(0, 20).map(event => ({
      label: labelById.get(event.link_id) ?? 'Removed link',
      event: event.event,
      slot: event.slot,
      at: event.created_at,
    }));
  }

  return {
    song: { id: song.id, title: song.title },
    pack: pack ? {
      enabled: (pack as SyncPackRow).enabled,
      details: (pack as SyncPackRow).details ?? {},
      fullWavUrl: pack.full_wav_url ?? '',
      instrumentalWavUrl: pack.instrumental_wav_url ?? '',
      updatedAt: pack.updated_at,
    } : null,
    mix: version ? { versionId: version.id, name: withVersionDisplayName(version).display_name } : null,
    links,
    activity,
    contact: { name: contact.name, email: contact.email },
  };
}

