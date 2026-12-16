import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { recordSyncEvent, resolveSyncLink, signMixUrl, type SyncSlot } from '@/lib/syncPack';
import { isSyncSlot, isSyncToken, normalizeSyncFileUrl } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store, max-age=0', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };
const denied = () => NextResponse.json({ error: 'Not found' }, { status: 404, headers });

// Every download goes through here first, so it's counted for that person's
// link even when the file lives in Dropbox or Drive. Then it redirects: the
// file bytes never pass through Song Room's functions.
export async function GET(_req: NextRequest, props: { params: Promise<{ token: string; slot: string }> }) {
  try {
    const { token, slot } = await props.params;
    if (!isSyncToken(token) || !isSyncSlot(slot)) return denied();
    const resolved = await resolveSyncLink(token);
    if (!resolved) return denied();
    const { pack, link } = resolved;

    let location: string | null = null;
    if (slot === 'mix') {
      const { data: song } = await supabaseServer.from('songs').select('title').eq('id', pack.song_id).maybeSingle();
      location = await signMixUrl(pack.song_id, song?.title ?? null, true);
      if (!location) return NextResponse.json({ error: 'This file is temporarily unavailable.' }, { status: 503, headers });
    } else {
      // Re-check the stored link against the allowed hosts before redirecting.
      const stored = slot === 'full_wav' ? pack.full_wav_url : pack.instrumental_wav_url;
      const checked = normalizeSyncFileUrl(stored);
      location = checked || null;
      if (!location) return denied();
    }

    await recordSyncEvent(link, 'download', slot as SyncSlot);
    return new Response(null, { status: 307, headers: { ...headers, Location: location } });
  } catch {
    return NextResponse.json({ error: 'This file is temporarily unavailable.' }, { status: 503, headers });
  }
}
