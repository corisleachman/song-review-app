import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { readCollaborationInput } from '@/lib/collaborationInput';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { readHandoffForWorkspace, updateHandoffForWorkspace } from '@/lib/songHandoff';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };

export async function GET(req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  const { songId } = await props.params;
  try {
    noStore();
    if (!songId) return NextResponse.json({ error: 'Song ID is required' }, { status: 400 });

    const resolved = await resolveCanonicalIdentity();
    if (!resolved) {
      return NextResponse.json({ error: 'You must be signed in to view this song.' }, { status: 401 });
    }

    const result = await readHandoffForWorkspace(songId, resolved.identity.workspaceId);
    return NextResponse.json(result.body, { status: result.status, headers: NO_STORE });
  } catch (error) {
    console.error('Error reading song handoff:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not load where this song is at.' }, { status: 500 });
  }
}

// Any workspace member can change who a song is with and the next step.
export async function PATCH(req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  const { songId } = await props.params;
  try {
    noStore();
    if (!songId) return NextResponse.json({ error: 'Song ID is required' }, { status: 400 });

    const resolved = await resolveCanonicalIdentity();
    if (!resolved) {
      return NextResponse.json({ error: 'You must be signed in to update this song.' }, { status: 401 });
    }

    const body = await readCollaborationInput(req);
    if (!body) return NextResponse.json({ error: 'Invalid update.' }, { status: 400 });

    const result = await updateHandoffForWorkspace(songId, resolved.identity.workspaceId, resolved.identity.userId, {
      withUserId: body.withUserId,
      nextStep: body.nextStep,
    });

    return NextResponse.json(result.body, { status: result.status, headers: NO_STORE });
  } catch (error) {
    console.error('Error updating song handoff:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 });
  }
}
