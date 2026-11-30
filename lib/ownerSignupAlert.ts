import { after } from 'next/server';
import { Resend } from 'resend';
import { APP_OWNER_EMAIL } from '@/lib/appOwner';
import { EMAIL_FROM, escapeHtml, renderEmailShell } from '@/lib/emailTemplates';

export interface NewAccountAlert {
  userId: string;
  email: string | null;
  displayName: string | null;
  createdAt: string;
}

export function buildOwnerSignupAlertEmail(alert: NewAccountAlert, origin: string) {
  const who = alert.displayName?.trim() || alert.email || 'Someone';
  const when = new Date(alert.createdAt).toUTCString().replace(' GMT', ' UTC');
  const directory = new URL(
    `/admin/signups?q=${encodeURIComponent(alert.email ?? '')}`,
    origin,
  ).toString();
  const subject = `New Song Room signup: ${who}`;
  const lines = [
    `Name: ${alert.displayName?.trim() || 'Not given'}`,
    `Email: ${alert.email ?? 'Not given'}`,
    `Signed up: ${when}`,
  ];
  const html = renderEmailShell({
    origin,
    preheader: `${who} just created a Song Room account.`,
    workspaceName: 'Song Room',
    eyebrow: 'New signup',
    headline: `${who} just joined`,
    bodyHtml: lines.map(line => `<p style="margin:0 0 8px">${escapeHtml(line)}</p>`).join(''),
    cta: { label: 'Open signups', href: directory },
    footerReason: 'You get this because you own Song Room.',
    showSettings: false,
  });
  const text = [`${who} just created a Song Room account.`, '', ...lines, '', `Open signups: ${directory}`].join('\n');
  return { subject, html, text };
}

// Sends one alert to the app owner for a genuinely new account. The caller
// only schedules this when it won the insert of the user's first profile row,
// so sign-ins, retries and parallel first requests can't send it twice.
export function scheduleOwnerSignupAlert(alert: NewAccountAlert) {
  if (process.env.EMAIL_NOTIFICATIONS_ENABLED === 'false') return;
  if (process.env.OWNER_SIGNUP_ALERTS_ENABLED === 'false') return;
  if (process.env.VERCEL_ENV !== 'production') return;

  after(async () => {
    try {
      const apiKey = process.env.RESEND_API_KEY?.trim();
      if (!apiKey) {
        console.warn('[owner-signup-alert] Missing email provider configuration.');
        return;
      }
      const message = buildOwnerSignupAlertEmail(alert, 'https://www.song-room.live');
      const result = await new Resend(apiKey).emails.send({
        from: EMAIL_FROM,
        to: APP_OWNER_EMAIL,
        subject: message.subject,
        html: message.html,
        text: message.text,
      }, { idempotencyKey: `owner-signup/${alert.userId}` });
      if (result.error) console.warn('[owner-signup-alert] Provider rejected the alert.');
      else console.info('[owner-signup-alert] Alert submitted.');
    } catch {
      // Provider errors can include the new user's details.
      console.warn('[owner-signup-alert] Could not submit the alert.');
    }
  });
}
