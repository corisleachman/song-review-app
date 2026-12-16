import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { resolveSyncLink, signSongArtworkUrl } from '@/lib/syncPack';
import { isSyncToken } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store, max-age=0', 'Referrer-Policy': 'no-referrer' };
const denied = () => NextResponse.json({ error: 'Not found' }, { status: 404, headers });

// Artwork for a sync pack works even when the song itself isn't public.
export async function GET(_req: NextRequest, props: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await props.params;
    if (!isSyncToken(token)) return denied();
    const resolved = await resolveSyncLink(token);
    if (!resolved) return denied();
    const { data: song } = await supabaseServer.from('songs').select('id, image_url').eq('id', resolved.pack.song_id).maybeSingle();
    const url = song ? await signSongArtworkUrl(song.id, song.image_url) : null;
    if (!url) return denied();
    return new Response(null, { status: 307, headers: { ...headers, Location: url } });
  } catch {
    return denied();
  }
}
