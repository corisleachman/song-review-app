'use client';

// Client side of the B04 funnel events. Fire-and-forget: tracking must never
// block or break the action the person is taking.

export type ClientPlanEvent =
  | 'upgrade_prompt_shown'
  | 'upgrade_prompt_dismissed'
  | 'upgrade_prompt_selected';

export type ClientPlanEventContext =
  | 'collaborators'
  | 'storage'
  | 'storage_warning'
  | 'playlist_embed'
  | 'settings_plan';

const shownThisSession = new Set<string>();

export function trackPlanEvent(
  event: ClientPlanEvent,
  context: ClientPlanEventContext,
  options?: { targetPlan?: 'pro' | 'studio' | null; onceKey?: string },
) {
  if (typeof window === 'undefined') return;

  // Cap repeat impressions: one "shown" per prompt per page session.
  if (event === 'upgrade_prompt_shown') {
    const key = options?.onceKey ?? context;
    if (shownThisSession.has(key)) return;
    shownThisSession.add(key);
  }

  try {
    void fetch('/api/plan-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, context, targetPlan: options?.targetPlan ?? null }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // ignore
  }
}

// Upload and invite routes answer a plan limit with this payload shape.
export function getPlanLimitType(payload: unknown): 'storage' | 'collaborators' | null {
  if (!payload || typeof payload !== 'object') return null;
  const value = payload as { error?: unknown; limitType?: unknown };
  if (value.error !== 'PLAN_LIMIT_REACHED') return null;
  if (value.limitType === 'storage' || value.limitType === 'collaborators') return value.limitType;
  return null;
}

export class PlanLimitError extends Error {
  limitType: 'storage' | 'collaborators';

  constructor(limitType: 'storage' | 'collaborators') {
    super(limitType === 'storage'
      ? 'Not enough storage left for this file.'
      : 'This workspace has reached its collaborator limit.');
    this.name = 'PlanLimitError';
    this.limitType = limitType;
  }
}

export function isPlanLimitError(error: unknown): error is PlanLimitError {
  return error instanceof PlanLimitError;
}
