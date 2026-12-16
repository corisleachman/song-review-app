import { after } from 'next/server';
import { Resend } from 'resend';
import { APP_OWNER_EMAIL } from '@/lib/appOwner';
import { EMAIL_FROM, escapeHtml, paragraphHtml, renderEmailShell } from '@/lib/emailTemplates';

// Emails the app owner when the server logs an error in Production, at most
// once per clock hour. The hour is the Resend idempotency key, so separate
// serverless instances can't send more than one email for the same hour
// either. Only a short fixed label ever goes in the email: never error
// messages, request data or user details.

const LOGS_URL = 'https://vercel.com/corisleachmans-projects/song-review-app-v2/logs?levels=error';
const ORIGIN = 'https://www.song-room.live';

let lastHourSent: string | null = null;
let retryAfterMs = 0;
const RETRY_BACKOFF_MS = 5 * 60 * 1000;
// Resend refuses a repeat idempotency key when another instance already sent this hour's email.
const ALREADY_SENT_ERRORS = new Set(['invalid_idempotent_request', 'concurrent_idempotent_requests']);
let installed = false;

export function alertHourKey(now: Date): string {
  return now.toISOString().slice(0, 13); // e.g. 2026-12-02T16
}

// Keeps only the fixed part of a log label, such as "[songs/public-comments GET] error:".
export function alertArea(label: unknown): string {
  if (typeof label !== 'string') return 'Unlabelled server error';
  const cleaned = label.split(/[?=]/)[0].replace(/[^A-Za-z0-9 [\]/_:.()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  return cleaned || 'Unlabelled server error';
}

// Node prints its own warnings (ExperimentalWarning, DeprecationWarning, ...)
// through console.error, e.g. "(node:7) ExperimentalWarning: ...". Those, and
// other lines that start with "Warning:", are not errors and must not alert.
const NODE_WARNING = /^\(node:\d+\)\s+(?:\[[A-Z0-9_]+\]\s+)?[A-Za-z]*Warning\b/;
export function isNonErrorLog(label: unknown): boolean {
  if (typeof label !== 'string') return false;
  const text = label.trimStart();
  return NODE_WARNING.test(text) || /^Warning:/.test(text);
}

export function alertsEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.VERCEL_ENV !== 'production') return false;
  if (env.EMAIL_NOTIFICATIONS_ENABLED === 'false') return false;
  if (env.SERVER_ERROR_ALERTS_ENABLED === 'false') return false;
  return Boolean(env.RESEND_API_KEY?.trim());
}

export function buildServerErrorAlertEmail(area: string, now: Date) {
  const when = now.toUTCString().replace(' GMT', ' UTC');
  const subject = 'Song Room server error';
  const lines = [
    `Where: ${area}`,
    `First seen: ${when}`,
    'You get at most one of these emails an hour, so there may have been more errors since.',
    'Vercel keeps logs for one hour on the current plan, so check them soon.',
  ];
  const html = renderEmailShell({
    origin: ORIGIN,
    preheader: `A server error was logged in ${area}.`,
    workspaceName: 'Song Room',
    eyebrow: 'Server error',
    headline: 'Song Room logged a server error',
    bodyHtml: lines.map(line => paragraphHtml(escapeHtml(line))).join(''),
    cta: { label: 'Open error logs', href: LOGS_URL },
    footerReason: 'You get this because you own Song Room.',
    showSettings: false,
  });
  const text = ['Song Room logged a server error.', '', ...lines, '', `Open error logs: ${LOGS_URL}`].join('\n');
  return { subject, html, text };
}

export async function sendServerErrorAlert(label: unknown, now = new Date()): Promise<void> {
  if (!alertsEnabled()) return;
  const hour = alertHourKey(now);
  if (lastHourSent === hour) return;
  if (now.getTime() < retryAfterMs) return;
  lastHourSent = hour; // Also guards concurrent calls while this one is in flight.
  let delivered = false;
  try {
    const message = buildServerErrorAlertEmail(alertArea(label), now);
    const result = await new Resend(process.env.RESEND_API_KEY!.trim()).emails.send({
      from: EMAIL_FROM,
      to: APP_OWNER_EMAIL,
      subject: message.subject,
      html: message.html,
      text: message.text,
    }, { idempotencyKey: `server-error-alert/${hour}` });
    const errorName = (result.error as { name?: unknown } | null)?.name;
    delivered = !result.error || (typeof errorName === 'string' && ALREADY_SENT_ERRORS.has(errorName));
    if (!delivered) console.warn('[server-error-alert] Alert not sent by provider.');
  } catch {
    console.warn('[server-error-alert] Could not submit the alert.');
  }
  if (!delivered) {
    // Let a later error this hour try again, after a short backoff.
    lastHourSent = null;
    retryAfterMs = now.getTime() + RETRY_BACKOFF_MS;
  }
}

function schedule(label: unknown) {
  const send = () => sendServerErrorAlert(label);
  try {
    after(send); // Inside a request: runs after the response, before the function stops.
  } catch {
    void send(); // Outside a request scope, `after` is unavailable.
  }
}

// Wraps console.error so every server error log can raise the hourly alert,
// without changing the 90-odd places that log errors.
export function installServerErrorAlerts() {
  if (installed || !alertsEnabled()) return;
  installed = true;
  const original = console.error.bind(console);
  let inside = false;
  console.error = (...args: unknown[]) => {
    original(...args);
    if (inside || isNonErrorLog(args[0])) return;
    inside = true;
    try {
      schedule(args[0]);
    } catch {
      // Alerting must never break the code that logged the error.
    } finally {
      inside = false;
    }
  };
}
