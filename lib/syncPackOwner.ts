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

// Per-link totals read every stored event (only two narrow columns, a page at
// a time), so busy links can't push another link's older events out of a
// fixed-size window. Events are already deduplicated per 10 minutes, so this
// stays small; the page cap only guards against runaway growth.
const EVENT_PAGE_SIZE = 1000;
const EVENT_PAGE_CAP = 50;

async function countSyncEvents(packId: string) {
  const counts = new Map<string, { view: number; play: number; download: number }>();
  for (let page = 0; page < EVENT_PAGE_CAP; page += 1) {
    const from = page * EVENT_PAGE_SIZE;
    const { data, error } = await supabaseServer.from('sync_pack_events').select('link_id, event')
      .eq('pack_id', packId).order('id', { ascending: true }).range(from, from + EVENT_PAGE_SIZE - 1);
    if (error) throw error;
    for (const row of data ?? []) {
      const entry = counts.get(row.link_id) ?? { view: 0, play: 0, download: 0 };
      if (row.event === 'view' || row.event === 'play' || row.event === 'download') entry[row.event as 'view' | 'play' | 'download'] += 1;
      counts.set(row.link_id, entry);
    }
    if (!data || data.length < EVENT_PAGE_SIZE) break;
  }
  return counts;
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
    const [{ data: linkRows, error: linksError }, counts, { data: recent, error: recentError }] = await Promise.all([
      supabaseServer.from('sync_pack_links').select('id, pack_id, label, token, enabled, created_at')
        .eq('pack_id', pack.id).order('created_at', { ascending: true }),
      countSyncEvents(pack.id),
      supabaseServer.from('sync_pack_events').select('link_id, event, slot, created_at')
        .eq('pack_id', pack.id).neq('event', 'view').order('created_at', { ascending: false }).limit(20),
    ]);
    if (linksError) throw linksError;
    if (recentError) throw recentError;
    const labelById = new Map((linkRows ?? []).map(link => [link.id, link.label]));
    links = (linkRows ?? []).map(link => {
      const own = counts.get(link.id);
      return { ...link, views: own?.view ?? 0, plays: own?.play ?? 0, downloads: own?.download ?? 0 };
    });
    activity = (recent ?? []).map(event => ({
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

