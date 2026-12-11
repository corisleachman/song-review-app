import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { setSongPriorityOrderForWorkspace } from '@/lib/songHandoff';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// A full order is a list of song ids (about 39 bytes each), so this allows a
// larger body than the 16 KiB collaboration ceiling: room for 2,000 songs.
const MAX_ORDER_BODY_BYTES = 96 * 1024;

async function readOrderBody(request: Request): Promise<Record<string, unknown> | null> {
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_ORDER_BODY_BYTES) return null;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > MAX_ORDER_BODY_BYTES) return null;
    const value: unknown = JSON.parse(raw);
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

// Save the shared priority order of the caller's active workspace. Any member
// can reorder; the database function only touches songs in that workspace.
export async function PUT(req: NextRequest) {
  try {
    noStore();

    const resolved = await resolveCanonicalIdentity();
    if (!resolved) {
      return NextResponse.json({ error: 'You must be signed in to reorder songs.' }, { status: 401 });
    }

    const body = await readOrderBody(req);
    if (!body) return NextResponse.json({ error: 'Invalid song order.' }, { status: 400 });

    const result = await setSongPriorityOrderForWorkspace(resolved.identity.workspaceId, body.songIds);
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch (error) {
    console.error('Error saving song priority order:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not save the order. Please try again.' }, { status: 500 });
  }
}
