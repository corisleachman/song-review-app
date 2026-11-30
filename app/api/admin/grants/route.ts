import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAuthenticatedUser } from '@/lib/currentUser';
import { isAppOwner } from '@/lib/appOwner';
import { grantPromotionalPro, isUuid } from '@/lib/promotionalGrants';

export const dynamic = 'force-dynamic';

const FAILURE_MESSAGES = {
  workspace_not_found: 'That workspace no longer exists.',
  workspace_not_eligible: 'Only a Free workspace with no paid subscription can get promotional Pro.',
  recipient_not_owner: 'That person does not own this workspace.',
  failed: 'Could not grant Pro. Nothing was changed; try again.',
} as const;

// POST { accountId, recipientUserId } — app owner only (B06).
export async function POST(req: NextRequest) {
  const owner = await getCurrentAuthenticatedUser();
  if (!isAppOwner(owner)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const { accountId, recipientUserId } = (body ?? {}) as Record<string, unknown>;
  if (!isUuid(accountId) || !isUuid(recipientUserId)) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const result = await grantPromotionalPro({ accountId, recipientUserId, grantedByUserId: owner!.id });
  if ('reason' in result) {
    const status = result.reason === 'failed' ? 500 : result.reason === 'workspace_not_found' ? 404 : 409;
    return NextResponse.json({ error: FAILURE_MESSAGES[result.reason] }, { status });
  }
  return NextResponse.json(result, { status: result.wasCreated ? 201 : 200 });
}
