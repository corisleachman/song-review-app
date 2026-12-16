import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { readCollaborationInput } from '@/lib/collaborationInput';
import { supabaseServer } from '@/lib/supabaseServer';
import { buildSyncPackPayload, requireOwnerSong } from '@/lib/syncPackOwner';
import { normalizeSyncLabel } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

// Turn one recipient's link on or off, or rename it.
export async function PATCH(req: NextRequest, props: { params: Promise<{ songId: string; linkId: string }> }) {
  const { songId, linkId } = await props.params;
  try {
    noStore();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(linkId)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const owner = await requireOwnerSong(songId);
    if ('error' in owner) return owner.error;

    const body = await readCollaborationInput(req);
    if (!body) return NextResponse.json({ error: 'Invalid link update.' }, { status: 400 });
    const update: { enabled?: boolean; label?: string } = {};
    if (body.enabled !== undefined) {
      if (typeof body.enabled !== 'boolean') return NextResponse.json({ error: 'Invalid link update.' }, { status: 400 });
      update.enabled = body.enabled;
    }
    if (body.label !== undefined) {
      const label = normalizeSyncLabel(body.label);
      if (!label) return NextResponse.json({ error: 'Give the link a name of up to 80 characters.' }, { status: 400 });
      update.label = label;
    }
    if (!Object.keys(update).length) return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });

    // The link must belong to this song's pack.
    const { data: pack, error: packError } = await supabaseServer
      .from('sync_packs').select('id').eq('song_id', owner.song.id).maybeSingle();
    if (packError) throw packError;
    if (!pack) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const { data: updated, error } = await supabaseServer.from('sync_pack_links')
      .update(update).eq('id', linkId).eq('pack_id', pack.id).select('id').maybeSingle();
    if (error) throw error;
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    return NextResponse.json(await buildSyncPackPayload(owner.song), { headers: NO_STORE });
  } catch (error) {
    console.error('[sync-pack] link update failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not update the link.' }, { status: 500 });
  }
}
