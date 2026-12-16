import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { readCollaborationInput } from '@/lib/collaborationInput';
import { supabaseServer } from '@/lib/supabaseServer';
import { buildSyncPackPayload, requireOwnerSong } from '@/lib/syncPackOwner';
import { normalizeSyncDetails, normalizeSyncFileUrl } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

export async function GET(_req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  const { songId } = await props.params;
  try {
    noStore();
    const owner = await requireOwnerSong(songId);
    if ('error' in owner) return owner.error;
    return NextResponse.json(await buildSyncPackPayload(owner.song), { headers: NO_STORE });
  } catch (error) {
    console.error('[sync-pack] read failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not load the sync pack.' }, { status: 500 });
  }
}

const SYNC_PACK_BODY_LIMIT = 48 * 1024;

export async function PUT(req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  const { songId } = await props.params;
  try {
    noStore();
    const owner = await requireOwnerSong(songId);
    if ('error' in owner) return owner.error;

    // Lyrics (8,000 characters, up to 4 bytes each) plus 12 writers need more
    // room than the 16 KiB collaboration default.
    const body = await readCollaborationInput(req, SYNC_PACK_BODY_LIMIT);
    if (!body) return NextResponse.json({ error: 'Invalid sync pack details.' }, { status: 400 });

    if (body.enabled !== undefined && typeof body.enabled !== 'boolean') {
      return NextResponse.json({ error: 'Invalid sync pack details.' }, { status: 400 });
    }
    const details = normalizeSyncDetails(body.details);
    if (!details.ok) return NextResponse.json({ error: details.error }, { status: 400 });
    const fullWavUrl = normalizeSyncFileUrl(body.fullWavUrl);
    const instrumentalWavUrl = normalizeSyncFileUrl(body.instrumentalWavUrl);
    if (fullWavUrl === null || instrumentalWavUrl === null) {
      return NextResponse.json({ error: 'Links must be https share links from Dropbox, Google Drive, WeTransfer, Box, OneDrive, iCloud or DISCO.' }, { status: 400 });
    }

    const row: Record<string, unknown> = {
      song_id: owner.song.id,
      account_id: owner.song.account_id,
      details: details.details,
      full_wav_url: fullWavUrl || null,
      instrumental_wav_url: instrumentalWavUrl || null,
      updated_at: new Date().toISOString(),
    };
    if (typeof body.enabled === 'boolean') row.enabled = body.enabled;

    const { error } = await supabaseServer.from('sync_packs').upsert(row, { onConflict: 'song_id' });
    if (error) throw error;

    return NextResponse.json(await buildSyncPackPayload(owner.song), { headers: NO_STORE });
  } catch (error) {
    console.error('[sync-pack] save failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not save the sync pack.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  // Just the on/off switch, so flipping it never touches unsaved details.
  const { songId } = await props.params;
  try {
    noStore();
    const owner = await requireOwnerSong(songId);
    if ('error' in owner) return owner.error;
    const body = await readCollaborationInput(req);
    if (!body || typeof body.enabled !== 'boolean') {
      return NextResponse.json({ error: 'Provide enabled as true or false.' }, { status: 400 });
    }
    const { error } = await supabaseServer.from('sync_packs').upsert({
      song_id: owner.song.id,
      account_id: owner.song.account_id,
      enabled: body.enabled,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'song_id' });
    if (error) throw error;
    return NextResponse.json(await buildSyncPackPayload(owner.song), { headers: NO_STORE });
  } catch (error) {
    console.error('[sync-pack] toggle failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not update the sync pack.' }, { status: 500 });
  }
}
