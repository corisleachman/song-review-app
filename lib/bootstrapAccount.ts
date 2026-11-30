import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { supabaseServer } from '@/lib/supabaseServer';
import { attributeReferralOnSignup, REFERRAL_COOKIE_NAME } from '@/lib/referrals';
import type { AuthenticatedUser } from '@/lib/currentUser';
import { normalizeAccountPlan, isMissingPlanColumnError, type AccountPlan } from '@/lib/plans';
import { findValidActiveWorkspaceMembership, readActiveWorkspaceCookie } from '@/lib/activeWorkspace';
import { RequestTiming } from '@/lib/requestTiming';
import { scheduleOwnerSignupAlert } from '@/lib/ownerSignupAlert';

interface ProfileRecord {
  id: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
  updated_at: string;
}

type NotificationMode = 'all_members' | 'owner_only';

function normalizeNotificationMode(value: unknown): NotificationMode {
  if (value === 'owner_only') return 'owner_only';
  return 'all_members';
}

interface WorkspaceRecord {
  id: string;
  name: string;
  image_url: string | null;
  slug: string | null;
  plan: AccountPlan;
  notification_mode: NotificationMode;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
}

interface MembershipRecord {
  account_id: string;
  user_id: string;
  role: 'owner' | 'member';
  joined_at: string;
}

interface WorkspaceLoadAttempt {
  workspace: WorkspaceRecord | null;
  error: unknown | null;
}

export interface BootstrapResult {
  user: AuthenticatedUser;
  profile: ProfileRecord;
  workspace: WorkspaceRecord;
  membership: MembershipRecord;
}

function getWorkspaceName(user: AuthenticatedUser) {
  const base = user.displayName?.trim() || user.email?.split('@')[0]?.trim() || 'My';
  return `${base}'s Workspace`;
}

function chooseDefaultMembership(memberships: MembershipRecord[]) {
  const memberWorkspace = memberships.find(membership => membership.role === 'member');
  if (memberWorkspace) return memberWorkspace;

  return memberships.find(membership => membership.role === 'owner') ?? null;
}

function isMissingImageColumnError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;

  const message = 'message' in error && typeof error.message === 'string'
    ? error.message.toLowerCase()
    : '';

  const details = 'details' in error && typeof error.details === 'string'
    ? error.details.toLowerCase()
    : '';

  return (
    message.includes('image_url')
    && (
      message.includes('column')
      || details.includes('column')
      || message.includes('schema cache')
    )
  );
}

async function loadWorkspace(accountId: string): Promise<WorkspaceRecord> {
  const workspaceWithPlan = await supabaseServer
    .from('accounts')
    .select('id, name, image_url, slug, plan, notification_mode, created_by_user_id, created_at, updated_at')
    .eq('id', accountId)
    .single();

  if (!workspaceWithPlan.error) {
    return {
      ...(workspaceWithPlan.data as Omit<WorkspaceRecord, 'plan'> & { plan?: string | null }),
      plan: normalizeAccountPlan(workspaceWithPlan.data?.plan),
      notification_mode: normalizeNotificationMode((workspaceWithPlan.data as Record<string, unknown>)?.notification_mode),
    };
  }

  if (isMissingImageColumnError(workspaceWithPlan.error)) {
    const workspaceWithoutImage = await supabaseServer
      .from('accounts')
      .select('id, name, slug, plan, created_by_user_id, created_at, updated_at')
      .eq('id', accountId)
      .single();

    if (!workspaceWithoutImage.error) {
      return {
        ...(workspaceWithoutImage.data as Omit<WorkspaceRecord, 'image_url' | 'plan'> & { plan?: string | null }),
        image_url: null,
        plan: normalizeAccountPlan(workspaceWithoutImage.data?.plan),
        notification_mode: normalizeNotificationMode((workspaceWithoutImage.data as Record<string, unknown>)?.notification_mode),
      };
    }

    if (!isMissingPlanColumnError(workspaceWithoutImage.error)) {
      throw workspaceWithoutImage.error;
    }
  } else if (!isMissingPlanColumnError(workspaceWithPlan.error)) {
    throw workspaceWithPlan.error;
  }

  const workspaceWithoutPlan = await supabaseServer
    .from('accounts')
    .select('id, name, slug, created_by_user_id, created_at, updated_at')
    .eq('id', accountId)
    .single();

  if (workspaceWithoutPlan.error) throw workspaceWithoutPlan.error;

  return {
    ...(workspaceWithoutPlan.data as Omit<WorkspaceRecord, 'plan'>),
    image_url: null,
    plan: 'free',
    notification_mode: 'all_members',
  };
}

async function loadActiveWorkspaceCandidate(
  accountId: string,
  timing?: RequestTiming
): Promise<WorkspaceLoadAttempt> {
  try {
    const workspace = timing
      ? await timing.measure('active-workspace', () => loadWorkspace(accountId))
      : await loadWorkspace(accountId);

    return { workspace, error: null };
  } catch (error) {
    return { workspace: null, error };
  }
}

export async function bootstrapAccountForUser(
  user: AuthenticatedUser,
  timing?: RequestTiming,
  sealedReferralCode?: string | null,
  preferExistingProfile = false,
): Promise<BootstrapResult> {
  const profilePayload: Record<string, unknown> = {
    id: user.id,
    email: user.email,
    display_name: user.displayName,
    updated_at: new Date().toISOString(),
  };
  // Persist the Google profile photo when we have one (never overwrite with null).
  if (user.avatarUrl) {
    profilePayload.avatar_url = user.avatarUrl;
  }

  let createdProfile = false;
  const loadProfile = async () => {
    const existing = await supabaseServer
      .from('profiles')
      .select('id, email, display_name, created_at, updated_at, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    // A missing profile means this is the account's first visit. Insert-only,
    // so when parallel first requests race exactly one of them gets the row
    // back; that one alone reports the new account (B06).
    if (!existing.error && !existing.data) {
      const inserted = await supabaseServer
        .from('profiles')
        .upsert(profilePayload, { onConflict: 'id', ignoreDuplicates: true })
        .select('id, email, display_name, created_at, updated_at')
        .maybeSingle();
      if (!inserted.error && inserted.data) {
        createdProfile = true;
        return inserted;
      }
    }

    if (preferExistingProfile && !existing.error && existing.data && existing.data.email === user.email
      && existing.data.display_name === user.displayName
      && (!user.avatarUrl || existing.data.avatar_url === user.avatarUrl)) {
      return existing;
    }

    return supabaseServer
      .from('profiles')
      .upsert(profilePayload, { onConflict: 'id' })
      .select('id, email, display_name, created_at, updated_at')
      .single();
  };
  const profilePromise = timing ? timing.measure('profile', loadProfile) : loadProfile();

  const activeWorkspaceId = timing
    ? await timing.measure('workspace-cookie', readActiveWorkspaceCookie)
    : await readActiveWorkspaceCookie();

  const activeWorkspacePromise = activeWorkspaceId
    ? loadActiveWorkspaceCandidate(activeWorkspaceId, timing)
    : Promise.resolve(null);

  const membershipPromise = (async (): Promise<MembershipRecord | null> => {
    if (activeWorkspaceId) {
      const activeWorkspaceMembership = timing
        ? await timing.measure(
            'active-membership',
            () => findValidActiveWorkspaceMembership(user.id, activeWorkspaceId)
          )
        : await findValidActiveWorkspaceMembership(user.id, activeWorkspaceId);

      if (activeWorkspaceMembership) {
        return activeWorkspaceMembership as MembershipRecord;
      }
    }

    const { data: existingMemberships, error: membershipLookupError } = timing
      ? await timing.measure('memberships', async () => await supabaseServer
          .from('account_members')
          .select('account_id, user_id, role, joined_at')
          .eq('user_id', user.id)
          .order('joined_at', { ascending: true })
          .returns<MembershipRecord[]>())
      : await supabaseServer
          .from('account_members')
          .select('account_id, user_id, role, joined_at')
          .eq('user_id', user.id)
          .order('joined_at', { ascending: true })
          .returns<MembershipRecord[]>();

    if (membershipLookupError) throw membershipLookupError;
    return chooseDefaultMembership(existingMemberships ?? []);
  })();

  const [
    { data: profile, error: profileError },
    existingMembership,
    activeWorkspaceAttempt,
  ] = await Promise.all([
    profilePromise,
    membershipPromise,
    activeWorkspacePromise,
  ]);

  if (profileError) throw profileError;

  let newAccountId: string | null = null;
  let membership = existingMembership;

  if (!membership) {
    const { data, error } = await supabaseServer.rpc('ensure_initial_workspace_membership', {
      p_user_id: user.id,
      p_workspace_name: getWorkspaceName(user),
    });
    if (error) throw error;

    const row = (Array.isArray(data) && data.length === 1 ? data[0] : null) as Record<string, unknown> | null;
    if (!row || typeof row.account_id !== 'string' || !row.account_id.trim()
      || row.user_id !== user.id || (row.role !== 'owner' && row.role !== 'member')
      || typeof row.joined_at !== 'string' || typeof row.was_created !== 'boolean'
      || (row.was_created && row.role !== 'owner')) {
      throw new Error('Could not finish workspace setup.');
    }
    membership = {
      account_id: row.account_id,
      user_id: user.id,
      role: row.role,
      joined_at: row.joined_at,
    };
    newAccountId = row.was_created ? row.account_id : null;
  }

  if (!membership) {
    throw new Error('No workspace membership found for authenticated user.');
  }

  let workspace: WorkspaceRecord;

  if (activeWorkspaceId && membership.account_id === activeWorkspaceId && activeWorkspaceAttempt) {
    if (activeWorkspaceAttempt.error) throw activeWorkspaceAttempt.error;
    if (!activeWorkspaceAttempt.workspace) {
      throw new Error('Active workspace could not be loaded.');
    }
    workspace = activeWorkspaceAttempt.workspace;
  } else {
    workspace = timing
      ? await timing.measure('workspace', () => loadWorkspace(membership.account_id))
      : await loadWorkspace(membership.account_id);
  }

  // ── Referral attribution (best-effort) ──────────────────────────────────
  // Only runs when a brand-new account was just created (first-ever sign-in).
  // Prefer the sealed signup intent so confirmation can finish in another browser.
  // Fall back to the tsr_ref cookie for OAuth and same-browser flows.
  if (newAccountId) {
    let refCode = sealedReferralCode?.trim() || null;

    try {
      const { cookies } = await import('next/headers');
      const cookieStore = await cookies();
      const cookieRefCode = cookieStore.get(REFERRAL_COOKIE_NAME)?.value ?? null;
      refCode ??= cookieRefCode;

      if (refCode) {
        await attributeReferralOnSignup({
          referralCode:      refCode,
          referredUserId:    profile.id,
          referredAccountId: newAccountId,
        });
      }

      if (cookieRefCode) {
        cookieStore.delete(REFERRAL_COOKIE_NAME);
      }
    } catch (refErr) {
      console.error('[bootstrap] Referral attribution error (non-fatal):', safeErrorDetails(refErr));
    }
  }

  if (createdProfile) {
    scheduleOwnerSignupAlert({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      createdAt: (profile as ProfileRecord).created_at ?? new Date().toISOString(),
    });
  }

  return {
    user,
    profile: profile as ProfileRecord,
    workspace,
    membership,
  };
}
