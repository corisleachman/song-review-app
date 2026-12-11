import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { listWorkspaceInvites } from '@/lib/accountInvites';
import { loadThemeSettings } from '@/lib/profileThemeSettings';
import { supabaseServer } from '@/lib/supabaseServer';
import { listWorkspaceMembers } from '@/lib/workspaceMembers';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function countWorkspaceSongs(workspaceId: string) {
  const { count, error } = await supabaseServer
    .from('songs')
    .select('id', { count: 'exact', head: true })
    .eq('account_id', workspaceId);

  if (error) throw error;

  return count ?? 0;
}

// The bootstrap workspace record does not include storage usage, so read it
// directly. Settings > Plan showed 0 used before this.
async function readStorageBytesUsed(workspaceId: string) {
  const { data, error } = await supabaseServer
    .from('accounts')
    .select('storage_bytes_used')
    .eq('id', workspaceId)
    .maybeSingle();

  if (error) {
    console.error('Error reading storage usage:', safeErrorDetails(error));
    return 0;
  }
  return typeof data?.storage_bytes_used === 'number' ? data.storage_bytes_used : 0;
}

export async function GET() {
  try {
    noStore();

    const resolved = await resolveCanonicalIdentity();

    if (!resolved) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const ownerAccess = resolved.identity.membershipRole === 'owner';
    const [theme, members, songCount, invites, storageBytesUsed] = await Promise.all([
      loadThemeSettings(resolved.identity),
      listWorkspaceMembers(resolved.identity.workspaceId),
      countWorkspaceSongs(resolved.identity.workspaceId),
      ownerAccess ? listWorkspaceInvites(resolved.identity.workspaceId) : Promise.resolve([]),
      readStorageBytesUsed(resolved.identity.workspaceId),
    ]);

    return NextResponse.json(
      {
        identity: resolved.identity,
        workspace: {
          plan: resolved.bootstrap.workspace.plan,
          notification_mode: resolved.bootstrap.workspace.notification_mode ?? 'all_members',
          storage_bytes_used: storageBytesUsed,
        },
        theme,
        members,
        invites,
        songCount,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('Error loading settings summary:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not load settings summary.' }, { status: 500 });
  }
}
