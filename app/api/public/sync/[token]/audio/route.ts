import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { resolveSyncLink, signMixUrl } from '@/lib/syncPack';
import { isSyncToken } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store, max-age=0', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };
const denied = () => NextResponse.json({ error: 'Not found' }, { status: 404, headers });

// Streams the song's latest version for the page's player. Plays are counted
// by the page itself (POST /api/public/sync/[token]), not per range request.
export async function GET(_req: NextRequest, props: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await props.params;
    if (!isSyncToken(token)) return denied();
    const resolved = await resolveSyncLink(token);
    if (!resolved) return denied();
    const { data: song } = await supabaseServer.from('songs').select('title').eq('id', resolved.pack.song_id).maybeSingle();
    const url = await signMixUrl(resolved.pack.song_id, song?.title ?? null, false);
    if (!url) return NextResponse.json({ error: 'Audio is temporarily unavailable.' }, { status: 503, headers });
    return new Response(null, { status: 307, headers: { ...headers, Location: url } });
  } catch {
    return NextResponse.json({ error: 'Audio is temporarily unavailable.' }, { status: 503, headers });
  }
}

export const HEAD = GET;
