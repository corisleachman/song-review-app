import { readCollaborationInput } from '@/lib/collaborationInput';
import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { supabaseServer } from '@/lib/supabaseServer';
import { withVersionDisplayName } from '@/lib/versionDisplay';
import { loadVersionWithWorkspace, readVersionForWorkspace } from '@/lib/versionPageReads';
import { normalizeStorageObjectPath, removeStorageObjects } from '@/lib/storageCleanup';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, props: { params: Promise<{ versionId: string }> }) {
  const params = await props.params;
  try {
    const { versionId } = params;
    const resolved = await resolveCanonicalIdentity();

    if (!versionId) {
      return NextResponse.json({ error: 'Version ID is required' }, { status: 400 });
    }

    if (!resolved) {
      return NextResponse.json({ error: 'You must be signed in to view this version.' }, { status: 401 });
    }

    const result = await readVersionForWorkspace(versionId, resolved.identity.workspaceId);

    return NextResponse.json(result.body, {
      status: result.status,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error) {
    console.error('Error fetching version:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Version request failed.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, props: { params: Promise<{ versionId: string }> }) {
  const params = await props.params;
  try {
    const resolved = await resolveCanonicalIdentity();

    if (!resolved) {
      return NextResponse.json({ error: 'You must be signed in to update a version.' }, { status: 401 });
    }

    const body = await readCollaborationInput(req);
    if (!body) return NextResponse.json({ error: 'Invalid version details.' }, { status: 400 });
    const { label, notes } = body;
    if ((label != null && typeof label !== 'string') || (notes != null && typeof notes !== 'string')) {
      return NextResponse.json({ error: 'Invalid version details.' }, { status: 400 });
    }

    const { version, workspaceId } = await loadVersionWithWorkspace(params.versionId);

    if (!version) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 });
    }

    if (!workspaceId || workspaceId !== resolved.identity.workspaceId) {
      return NextResponse.json({ error: 'You do not have access to this version.' }, { status: 403 });
    }

    const updates: { label: string | null; notes?: string | null } = {
      label: typeof label === 'string' ? label : null,
    };

    if (notes !== undefined) {
      updates.notes = typeof notes === 'string' && notes.trim() ? notes.trim() : null;
    }

    const { data, error } = await supabaseServer
      .from('song_versions')
      .update(updates)
      .eq('id', params.versionId)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ version: withVersionDisplayName(data) });
  } catch (error) {
    console.error('Error updating version:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Version request failed.' }, { status: 500 });
  }
}

// B53: owner-only permanent delete of one finalized version. The database
// function refuses the song's last version, releases the audio bytes and
// returns the newest remaining version for the page to open next.
export async function DELETE(_req: NextRequest, props: { params: Promise<{ versionId: string }> }) {
  const params = await props.params;
  try {
    const resolved = await resolveCanonicalIdentity();

    if (!resolved) {
      return NextResponse.json({ error: 'You must be signed in to delete a version.' }, { status: 401 });
    }

    const { version, workspaceId } = await loadVersionWithWorkspace(params.versionId);

    if (!version) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 });
    }

    if (!workspaceId || workspaceId !== resolved.identity.workspaceId) {
      return NextResponse.json({ error: 'You do not have access to this version.' }, { status: 403 });
    }

    if (resolved.identity.membershipRole !== 'owner') {
      return NextResponse.json(
        { error: 'Only the workspace owner can delete versions.' },
        { status: 403 }
      );
    }

    const deleteResult = await supabaseServer.rpc('delete_version_and_release_storage', {
      p_version_id: params.versionId,
      p_account_id: resolved.identity.workspaceId,
    });

    if (deleteResult.error) {
      const code = (deleteResult.error as { code?: string }).code;
      if (code === '23514') {
        return NextResponse.json(
          { error: 'A song needs at least one version. Delete the song instead.' },
          { status: 409 }
        );
      }
      if (code === 'P0002') return NextResponse.json({ error: 'Version not found' }, { status: 404 });
      if (code === '42501') return NextResponse.json({ error: 'You do not have access to this version.' }, { status: 403 });
      throw deleteResult.error;
    }

    const row = (Array.isArray(deleteResult.data) ? deleteResult.data[0] : null) as
      | { file_path?: unknown; next_version_id?: unknown }
      | null;
    const audioPath = typeof row?.file_path === 'string'
      ? normalizeStorageObjectPath(row.file_path, 'song-files')
      : null;
    const storageCleanupPending = await removeStorageObjects('song-files', audioPath ? [audioPath] : []);

    return NextResponse.json({
      success: true,
      nextVersionId: typeof row?.next_version_id === 'string' ? row.next_version_id : null,
      storageCleanupPending,
    });
  } catch (error) {
    console.error('Error deleting version:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Version request failed.' }, { status: 500 });
  }
}
