import { Resend } from 'resend';
import { supabaseServer } from '@/lib/supabaseServer';
import { EMAIL_FROM, escapeHtml, paragraphHtml, renderEmailShell } from '@/lib/emailTemplates';

// B06: the app owner grants six months of Pro to a beta tester's Free workspace.
// The database function does the eligibility check, the grant and the plan
// change in one transaction, and returns an existing active grant unchanged.

export type GrantFailure = 'workspace_not_found' | 'workspace_not_eligible' | 'recipient_not_owner' | 'failed';

export interface GrantResult {
  ok: true;
  grantId: string;
  startsAt: string;
  expiresAt: string;
  wasCreated: boolean;
  notified: boolean;
}

const PUBLIC_ORIGIN = 'https://www.song-room.live';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === 'string' && UUID.test(value);

export function formatGrantDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function buildGrantEmail(input: { workspaceName: string; expiresAt: string; origin: string }) {
  const until = formatGrantDate(input.expiresAt);
  const link = new URL('/dashboard', input.origin).toString();
  const subject = 'You’ve got six months of Song Room Pro';
  const body = [
    `Thanks for testing Song Room. ${input.workspaceName} is now on Pro, free, until ${until}.`,
    'You won’t be charged and nothing renews automatically. When it ends, the workspace goes back to Free and keeps all your songs.',
  ];
  const html = renderEmailShell({
    origin: input.origin,
    preheader: `Pro is on for ${input.workspaceName} until ${until}.`,
    workspaceName: input.workspaceName,
    eyebrow: 'Beta thank-you',
    headline: 'Six months of Pro, on us',
    bodyHtml: body.map(line => paragraphHtml(escapeHtml(line))).join(''),
    cta: { label: 'Open Song Room', href: link },
    footerReason: 'You get this because Song Room’s owner added Pro to your workspace.',
    showSettings: false,
  });
  return { subject, html, text: [...body, '', `Open Song Room: ${link}`].join('\n') };
}

async function notifyRecipient(grantId: string): Promise<boolean> {
  const { data: grant, error } = await supabaseServer
    .from('promotional_grants')
    .select('id, account_id, recipient_user_id, expires_at, notified_at')
    .eq('id', grantId)
    .maybeSingle();
  if (error || !grant) return false;
  if (grant.notified_at) return true;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || process.env.EMAIL_NOTIFICATIONS_ENABLED === 'false') return false;

  const [{ data: profile }, { data: account }] = await Promise.all([
    supabaseServer.from('profiles').select('email').eq('id', grant.recipient_user_id).maybeSingle(),
    supabaseServer.from('accounts').select('name').eq('id', grant.account_id).maybeSingle(),
  ]);
  const to = profile?.email?.trim();
  if (!to) return false;

  // Always the public site: Preview URLs sit behind Vercel login, so their
  // logo and links would not load in the recipient's mail client.
  const origin = PUBLIC_ORIGIN;
  const message = buildGrantEmail({ workspaceName: account?.name || 'Your workspace', expiresAt: grant.expires_at, origin });
  const result = await new Resend(apiKey).emails.send(
    { from: EMAIL_FROM, to, subject: message.subject, html: message.html, text: message.text },
    { idempotencyKey: `promo-grant/${grant.id}` },
  );
  if (result.error) return false;

  await supabaseServer.from('promotional_grants').update({ notified_at: new Date().toISOString() }).eq('id', grant.id).is('notified_at', null);
  return true;
}

export async function grantPromotionalPro(input: {
  accountId: string;
  recipientUserId: string;
  grantedByUserId: string;
}): Promise<GrantResult | { ok: false; reason: GrantFailure }> {
  const { data, error } = await supabaseServer.rpc('grant_promotional_pro', {
    p_account_id: input.accountId,
    p_recipient_user_id: input.recipientUserId,
    p_granted_by_user_id: input.grantedByUserId,
  });
  if (error) {
    const message = String((error as { message?: unknown }).message ?? '');
    for (const reason of ['workspace_not_found', 'workspace_not_eligible', 'recipient_not_owner'] as const) {
      if (message.includes(reason)) return { ok: false, reason };
    }
    return { ok: false, reason: 'failed' };
  }
  const row = Array.isArray(data) && data.length === 1 ? data[0] as Record<string, unknown> : null;
  if (!row || !isUuid(row.grant_id) || typeof row.expires_at !== 'string' || typeof row.starts_at !== 'string' || typeof row.was_created !== 'boolean') {
    return { ok: false, reason: 'failed' };
  }

  // A retry after a failed email sends it then; a sent email is never repeated.
  let notified = false;
  try {
    notified = await notifyRecipient(row.grant_id);
  } catch {
    notified = false;
  }

  return { ok: true, grantId: row.grant_id, startsAt: row.starts_at, expiresAt: row.expires_at, wasCreated: row.was_created, notified };
}
