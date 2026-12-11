import type { AccountPlan, PlanLimitType } from '@/lib/plans';
import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { supabaseServer } from '@/lib/supabaseServer';

// Durable funnel events for B04. Server-only: rows are written with the
// service role into public.plan_events, which clients cannot read or write.
// Never store song titles, file names, comment text or email addresses here.

export const PLAN_EVENT_NAMES = [
  'plan_limit_hit',
  'upgrade_prompt_shown',
  'upgrade_prompt_dismissed',
  'upgrade_prompt_selected',
  'checkout_started',
  'checkout_completed',
] as const;

export type PlanEventName = typeof PLAN_EVENT_NAMES[number];

// Where the prompt or limit happened.
export const PLAN_EVENT_CONTEXTS = [
  'collaborators',
  'storage',
  'storage_warning',
  'playlist_embed',
  'settings_plan',
  'checkout',
] as const;

export type PlanEventContext = typeof PLAN_EVENT_CONTEXTS[number] | PlanLimitType;

export function isPlanEventName(value: unknown): value is PlanEventName {
  return typeof value === 'string' && (PLAN_EVENT_NAMES as readonly string[]).includes(value);
}

export function isPlanEventContext(value: unknown): value is PlanEventContext {
  return typeof value === 'string' && (PLAN_EVENT_CONTEXTS as readonly string[]).includes(value);
}

export interface PlanEventParams {
  event: PlanEventName;
  context: PlanEventContext;
  workspaceId?: string | null;
  userId?: string | null;
  viewerRole?: 'owner' | 'member' | null;
  plan?: AccountPlan | null;
  targetPlan?: AccountPlan | null;
}

let missingTableWarned = false;

// Best-effort: an analytics failure must never break the request that
// triggered it, so this logs and swallows every error.
export async function logPlanEvent(params: PlanEventParams): Promise<void> {
  console.info('[plan-event]', JSON.stringify(params));

  try {
    const { error } = await supabaseServer.from('plan_events').insert({
      event: params.event,
      context: params.context,
      account_id: params.workspaceId ?? null,
      user_id: params.userId ?? null,
      viewer_role: params.viewerRole ?? null,
      plan: params.plan ?? null,
      target_plan: params.targetPlan ?? null,
    });

    if (error) {
      const code = (error as { code?: string }).code;
      if (code === '42P01' || code === 'PGRST205') {
        if (!missingTableWarned) {
          missingTableWarned = true;
          console.warn('[plan-event] plan_events table is missing; event kept in logs only.');
        }
        return;
      }
      console.error('[plan-event] insert failed:', safeErrorDetails(error));
    }
  } catch (error) {
    console.error('[plan-event] insert failed:', safeErrorDetails(error));
  }
}
