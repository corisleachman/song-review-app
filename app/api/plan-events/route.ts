import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { NextRequest, NextResponse } from 'next/server';
import { resolveCanonicalIdentity } from '@/lib/canonicalIdentity';
import { isPlanEventContext, logPlanEvent } from '@/lib/planEvents';
import { normalizeAccountPlan } from '@/lib/plans';

// Client-reported prompt events only. Limit hits and checkout events are
// recorded by the server routes where they happen, so clients cannot send them.
const CLIENT_EVENTS = new Set([
  'upgrade_prompt_shown',
  'upgrade_prompt_dismissed',
  'upgrade_prompt_selected',
]);

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json().catch(() => null);
    const rawEvent = payload?.event;
    // Older clients sent upgrade_clicked; it means the same as selected.
    const event = rawEvent === 'upgrade_clicked' ? 'upgrade_prompt_selected' : rawEvent;
    const context = payload?.context ?? payload?.type;
    const rawTarget = payload?.targetPlan;

    if (typeof event !== 'string' || !CLIENT_EVENTS.has(event) || !isPlanEventContext(context)) {
      return NextResponse.json({ error: 'Invalid event payload.' }, { status: 400 });
    }

    const resolved = await resolveCanonicalIdentity();
    if (!resolved) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    await logPlanEvent({
      event: event as 'upgrade_prompt_shown' | 'upgrade_prompt_dismissed' | 'upgrade_prompt_selected',
      context,
      workspaceId: resolved.identity.workspaceId,
      userId: resolved.identity.userId,
      viewerRole: resolved.identity.membershipRole,
      plan: normalizeAccountPlan(resolved.bootstrap.workspace.plan),
      targetPlan: rawTarget === 'pro' || rawTarget === 'studio' ? rawTarget : null,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error('Error logging plan event:', safeErrorDetails(error));
    return NextResponse.json({ error: 'Could not log event.' }, { status: 500 });
  }
}
