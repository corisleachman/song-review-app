import { readCollaborationInput } from '@/lib/collaborationInput';
import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { supabaseServer } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, props: { params: Promise<{ songId: string }> }) {
  const params = await props.params;
  try {
    const { songId } = params;
    const resolved = await resolveCanonicalIdentity();

    if (!resolved) {
      return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const body = await readCollaborationInput(req);
    if (!body) return NextResponse.json({ error: 'Invalid sharing details.' }, { status: 400 });

    const hasIsPublic = typeof body.is_public === 'boolean';
    const hasComments = typeof body.public_comments_enabled === 'boolean';

    if (!hasIsPublic && !hasComments) {
      return NextResponse.json(
        { error: 'Provide is_public and/or public_comments_enabled as a boolean.' },
        { status: 400 }
      );
    }

    // Verify the song belongs to the user's workspace
    const { data: song, error: songError } = await supabaseServer
      .from('songs')
      .select('id, account_id, is_public, public_comments_enabled')
      .eq('id', songId)
      .maybeSingle();

    if (songError) throw songError;
    if (!song) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (song.account_id !== resolved.identity.workspaceId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Making a song public exposes private work outside the workspace, so
    // sharing settings are owner-only (PERMISSIONS_MODEL.md, 30 Nov 2026).
    if (resolved.identity.membershipRole !== 'owner') {
      return NextResponse.json(
        { error: 'Only the workspace owner can change public sharing.' },
        { status: 403 }
      );
    }

    const update: { is_public?: boolean; public_comments_enabled?: boolean } = {};
    if (typeof body.is_public === 'boolean') update.is_public = body.is_public;
    if (typeof body.public_comments_enabled === 'boolean') update.public_comments_enabled = body.public_comments_enabled;

    // Comments require a public link — if sharing is off, force comments off too
    const resultingIsPublic = typeof body.is_public === 'boolean' ? body.is_public : song.is_public;
    if (!resultingIsPublic) {
      update.public_comments_enabled = false;
    }

    const { data: updated, error: updateError } = await supabaseServer
      .from('songs')
      .update(update)
      .eq('id', songId)
      .select('is_public, public_comments_enabled')
      .single();

    if (updateError) throw updateError;

    return NextResponse.json(
      {
        is_public: updated.is_public,
        public_comments_enabled: updated.public_comments_enabled,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[songs/visibility] error:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
