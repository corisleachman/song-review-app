import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { readCollaborationInput } from '@/lib/collaborationInput';
import { supabaseServer } from '@/lib/supabaseServer';
import { latestFinalizedVersion, recordSyncEvent, resolveSyncContact, resolveSyncLink } from '@/lib/syncPack';
import { isSyncToken } from '@/lib/syncPackCore.mjs';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const HEADERS = { 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
// The same answer for a missing, switched-off or never-existing link, so a
// token can't be used to learn anything about private songs.
const notAvailable = () => NextResponse.json({ error: 'Not available' }, { status: 404, headers: HEADERS });

function hostLabel(url: string | null) {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith('dropbox.com') || host.endsWith('dropboxusercontent.com')) return 'Dropbox';
    if (host.endsWith('google.com')) return 'Google Drive';
    if (host.endsWith('wetransfer.com') || host === 'we.tl') return 'WeTransfer';
    if (host.endsWith('box.com')) return 'Box';
    if (host.endsWith('onedrive.live.com') || host === '1drv.ms' || host.endsWith('sharepoint.com')) return 'OneDrive';
    if (host.endsWith('icloud.com')) return 'iCloud';
    if (host.endsWith('disco.ac')) return 'DISCO';
    return 'an external site';
  } catch {
    return 'an external site';
  }
}

export async function GET(_req: NextRequest, props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  try {
    noStore();
    if (!isSyncToken(token)) return notAvailable();
    const resolved = await resolveSyncLink(token);
    if (!resolved) return notAvailable();
    const { link, pack } = resolved;

    const [{ data: song, error: songError }, { data: account, error: accountError }, version, contact] = await Promise.all([
      supabaseServer.from('songs').select('id, title, image_url').eq('id', pack.song_id).maybeSingle(),
      supabaseServer.from('accounts').select('name').eq('id', pack.account_id).maybeSingle(),
      latestFinalizedVersion(pack.song_id),
      resolveSyncContact(pack.account_id),
    ]);
    if (songError) throw songError;
    if (accountError) throw accountError;
    if (!song) return notAvailable();

    await recordSyncEvent(link, 'view', null);

    const details = pack.details ?? {};
    const base = `/api/public/sync/${encodeURIComponent(token)}`;
    return NextResponse.json({
      recipient: link.label,
      song: {
        title: song.title ?? 'Untitled',
        artist: details.artist || account?.name || null,
        artworkUrl: song.image_url ? `${base}/artwork` : null,
      },
      details,
      files: {
        mix: version?.file_path ? { downloadUrl: `${base}/download/mix`, streamUrl: `${base}/audio`, name: 'Full mix' } : null,
        fullWav: pack.full_wav_url ? { downloadUrl: `${base}/download/full_wav`, host: hostLabel(pack.full_wav_url) } : null,
        instrumentalWav: pack.instrumental_wav_url ? { downloadUrl: `${base}/download/instrumental_wav`, host: hostLabel(pack.instrumental_wav_url) } : null,
      },
      contact: { name: contact.name, email: contact.email },
    }, { headers: HEADERS });
  } catch (error) {
    console.error('[public/sync] read failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500, headers: HEADERS });
  }
}

// The page reports a play once the full mix actually starts.
export async function POST(req: NextRequest, props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  try {
    noStore();
    if (!isSyncToken(token)) return notAvailable();
    const body = await readCollaborationInput(req);
    if (!body || body.event !== 'play') return NextResponse.json({ error: 'Invalid event' }, { status: 400, headers: HEADERS });
    const resolved = await resolveSyncLink(token);
    if (!resolved) return notAvailable();
    await recordSyncEvent(resolved.link, 'play', 'mix');
    return new NextResponse(null, { status: 204, headers: HEADERS });
  } catch (error) {
    console.error('[public/sync] play failed:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500, headers: HEADERS });
  }
}
