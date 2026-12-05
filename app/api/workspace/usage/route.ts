import { unstable_noStore as noStore } from 'next/cache';
import { NextResponse } from 'next/server';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { getInviteState, listWorkspaceInvites } from '@/lib/accountInvites';
import {
  getCollaboratorLimit,
  getStorageLimit,
  isMissingPlanColumnError,
  normalizeAccountPlan,
} from '@/lib/plans';
import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { supabaseServer } from '@/lib/supabaseServer';
import { listWorkspaceMembers } from '@/lib/workspaceMembers';

// Usage numbers for contextual upgrade prompts (B04): exact storage and
// collaborator usage for owners, and the owner's name for members so a
// member-facing limit message can say who to ask.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    noStore();

    const resolved = await resolveCanonicalIdentity();
    if (!resolved) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const workspaceId = resolved.identity.workspaceId;
    const isOwner = resolved.identity.membershipRole === 'owner';

    const [accountResult, members, invites] = await Promise.all([
      supabaseServer
        .from('accounts')
        .select('plan, storage_bytes_used')
        .eq('id', workspaceId)
        .single(),
      listWorkspaceMembers(workspaceId),
      isOwner ? listWorkspaceInvites(workspaceId) : Promise.resolve([]),
    ]);

    if (accountResult.error && !isMissingPlanColumnError(accountResult.error)) {
      throw accountResult.error;
    }

    const plan = normalizeAccountPlan(accountResult.data?.plan ?? resolved.bootstrap.workspace.plan);
    const owner = members.find(member => member.role === 'owner');
    const pendingInvites = invites.filter(invite => getInviteState(invite) === 'pending').length;

    return NextResponse.json(
      {
        plan,
        viewerRole: resolved.identity.membershipRole,
        ownerName: isOwner ? null : (owner?.displayName ?? null),
        storageBytesUsed: accountResult.data?.storage_bytes_used ?? 0,
        storageLimitBytes: getStorageLimit(plan),
        collaboratorsUsed: isOwner
          ? members.filter(member => member.role !== 'owner').length + pendingInvites
          : null,
        collaboratorLimit: getCollaboratorLimit(plan),
      },
      { status: 200, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error) {
    console.error('Error loading workspace usage:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not load usage.' }, { status: 500 });
  }
}
