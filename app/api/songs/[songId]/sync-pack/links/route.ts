import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { readCollaborationInput } from '@/lib/collaborationInput';
import { supabaseServer } from '@/lib/supabaseServer';
import { newSyncToken } from '@/lib/syncPack';
import { buildSyncPackPayload, requireOwnerSong } from '@/lib/syncPackOwner';
import { normalizeSyncLabel, SYNC_LINK_LIMIT } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

// Creates a named link, one per recipient. Creating the first link also
// creates the pack (switched off until the owner turns it on).
export async function POST(req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  const { songId } = await props.params;
  try {
    noStore();
    const owner = await requireOwnerSong(songId);
    if ('error' in owner) return owner.error;

    const body = await readCollaborationInput(req);
    const label = normalizeSyncLabel(body?.label);
    if (!label) return NextResponse.json({ error: 'Give the link a name of up to 80 characters.' }, { status: 400 });

    const existing = await supabaseServer
      .from('sync_packs').select('id').eq('song_id', owner.song.id).maybeSingle();
    if (existing.error) throw existing.error;
    let pack = existing.data;
    if (!pack) {
      const created = await supabaseServer.from('sync_packs')
        .upsert({ song_id: owner.song.id, account_id: owner.song.account_id }, { onConflict: 'song_id' })
        .select('id').single();
      if (created.error) throw created.error;
      pack = created.data;
    }

    const { count, error: countError } = await supabaseServer
      .from('sync_pack_links').select('id', { count: 'exact', head: true }).eq('pack_id', pack.id);
    if (countError) throw countError;
    if ((count ?? 0) >= SYNC_LINK_LIMIT) {
      return NextResponse.json({ error: `A sync pack can have up to ${SYNC_LINK_LIMIT} links. Turn off or reuse an old one.` }, { status: 400 });
    }

    const { data: link, error } = await supabaseServer.from('sync_pack_links')
      .insert({ pack_id: pack.id, label, token: newSyncToken() })
      .select('id, token').single();
    if (error) throw error;

    return NextResponse.json({ ...(await buildSyncPackPayload(owner.song)), createdLink: link }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error('[sync-pack] link create failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not create the link.' }, { status: 500 });
  }
}
