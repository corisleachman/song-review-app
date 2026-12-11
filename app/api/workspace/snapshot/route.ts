import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { listSnapshotSongs } from '@/lib/songHandoff';
import { listWorkspaceMembers } from '@/lib/workspaceMembers';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Every song in the caller's active workspace with who it is with and the
// next step. Workspace members only: the workspace comes from the session.
export async function GET() {
  try {
    noStore();

    const resolved = await resolveCanonicalIdentity();
    if (!resolved) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

    const workspaceId = resolved.identity.workspaceId;
    const [songs, members] = await Promise.all([
      listSnapshotSongs(workspaceId),
      listWorkspaceMembers(workspaceId),
    ]);

    return NextResponse.json(
      {
        workspaceName: resolved.identity.workspaceName,
        currentUserId: resolved.identity.userId,
        members,
        songs,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error) {
    console.error('Error loading workspace snapshot:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not load the snapshot.' }, { status: 500 });
  }
}
