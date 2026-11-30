import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
function load(file, stubs = {}) {
  const exports = {};
  const source = ts.transpileModule(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'exports', source)(name => {
    if (Object.hasOwn(stubs, name)) return stubs[name];
    return require(name);
  }, exports);
  return exports;
}

const emailTemplates = load('lib/emailTemplates.ts', { '@/lib/emailArtworkUrl': {} });
const ACCOUNT = '11111111-1111-4111-8111-111111111111';
const RECIPIENT = '22222222-2222-4222-8222-222222222222';
const GRANT = '33333333-3333-4333-8333-333333333333';

function grantsModule({ rpc, grantRow, profileEmail = 'tester@example.test', sendError = null, env = {} } = {}) {
  const sent = [];
  const updates = [];
  const saved = { ...process.env };
  Object.assign(process.env, { RESEND_API_KEY: 'test-key', VERCEL_ENV: 'production', EMAIL_NOTIFICATIONS_ENABLED: '' }, env);
  const row = grantRow ?? { id: GRANT, account_id: ACCOUNT, recipient_user_id: RECIPIENT, expires_at: '2027-05-30T12:00:00Z', notified_at: null };
  const tableRows = {
    promotional_grants: row,
    profiles: { email: profileEmail },
    accounts: { name: 'Band <Room>' },
  };
  const from = table => {
    const chain = {
      select: () => chain,
      eq: () => chain,
      is: () => chain,
      maybeSingle: async () => ({ data: tableRows[table], error: null }),
      update: value => { updates.push({ table, value }); return chain; },
      then: resolve => resolve({ data: null, error: null }),
    };
    return chain;
  };
  const mod = load('lib/promotionalGrants.ts', {
    resend: { Resend: class { constructor() { this.emails = { send: async (msg, opts) => { sent.push({ msg, opts }); return { data: sendError ? null : { id: 'e' }, error: sendError }; } }; } } },
    '@/lib/supabaseServer': { supabaseServer: { from, rpc: async () => rpc ?? ({ data: [{ grant_id: GRANT, starts_at: '2026-11-30T12:00:00Z', expires_at: '2027-05-30T12:00:00Z', was_created: true }], error: null }) } },
    '@/lib/emailTemplates': emailTemplates,
  });
  return { mod, sent, updates, restore: () => { process.env = saved; } };
}

const input = { accountId: ACCOUNT, recipientUserId: RECIPIENT, grantedByUserId: RECIPIENT };

test('a new grant emails the recipient once with an idempotency key and records it', async () => {
  const h = grantsModule();
  try {
    const result = await h.mod.grantPromotionalPro(input);
    assert.equal(result.ok, true);
    assert.equal(result.wasCreated, true);
    assert.equal(result.notified, true);
    assert.equal(h.sent.length, 1);
    assert.equal(h.sent[0].msg.to, 'tester@example.test');
    assert.equal(h.sent[0].opts.idempotencyKey, `promo-grant/${GRANT}`);
    assert.match(h.sent[0].msg.html, /Band &lt;Room&gt;/);
    assert.match(h.sent[0].msg.text, /30 May 2027/);
    assert.deepEqual(h.updates.map(update => update.table), ['promotional_grants']);
  } finally { h.restore(); }
});

test('an already-notified grant is not emailed again', async () => {
  const h = grantsModule({ grantRow: { id: GRANT, account_id: ACCOUNT, recipient_user_id: RECIPIENT, expires_at: '2027-05-30T12:00:00Z', notified_at: '2026-11-30T12:00:00Z' } });
  try {
    const result = await h.mod.grantPromotionalPro(input);
    assert.equal(result.notified, true);
    assert.equal(h.sent.length, 0);
  } finally { h.restore(); }
});

test('a failed email still returns the grant but leaves it unnotified for a retry', async () => {
  const h = grantsModule({ sendError: { message: 'down' } });
  try {
    const result = await h.mod.grantPromotionalPro(input);
    assert.equal(result.ok, true);
    assert.equal(result.notified, false);
    assert.equal(h.updates.length, 0);
  } finally { h.restore(); }
});

for (const reason of ['workspace_not_found', 'workspace_not_eligible', 'recipient_not_owner']) {
  test(`database refusal ${reason} maps to a named failure`, async () => {
    const h = grantsModule({ rpc: { data: null, error: { message: `ERROR: ${reason}` } } });
    try {
      assert.deepEqual(await h.mod.grantPromotionalPro(input), { ok: false, reason });
      assert.equal(h.sent.length, 0);
    } finally { h.restore(); }
  });
}

test('an unexpected database reply is a generic failure', async () => {
  const h = grantsModule({ rpc: { data: [], error: null } });
  try {
    assert.deepEqual(await h.mod.grantPromotionalPro(input), { ok: false, reason: 'failed' });
  } finally { h.restore(); }
});

function route({ user, result }) {
  const calls = [];
  const mod = load('app/api/admin/grants/route.ts', {
    'next/server': { NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) } },
    '@/lib/currentUser': { getCurrentAuthenticatedUser: async () => user },
    '@/lib/appOwner': load('lib/appOwner.ts'),
    '@/lib/promotionalGrants': {
      isUuid: value => typeof value === 'string' && /^[0-9a-f-]{36}$/.test(value),
      grantPromotionalPro: async args => { calls.push(args); return result; },
    },
  });
  return { mod, calls };
}
const owner = { id: RECIPIENT, email: 'corisleachman@googlemail.com', emailConfirmed: true };
const req = body => ({ json: async () => body });

for (const [label, user] of [
  ['signed-out visitor', null],
  ['another verified user', { id: 'x', email: 'member@example.test', emailConfirmed: true }],
  ['unconfirmed owner email', { ...owner, emailConfirmed: false }],
]) {
  test(`grant route hides itself from a ${label}`, async () => {
    const r = route({ user });
    const response = await r.mod.POST(req({ accountId: ACCOUNT, recipientUserId: RECIPIENT }));
    assert.equal(response.status, 404);
    assert.equal(r.calls.length, 0);
  });
}

test('grant route rejects malformed ids before touching the database', async () => {
  const r = route({ user: owner });
  const response = await r.mod.POST(req({ accountId: 'nope', recipientUserId: RECIPIENT }));
  assert.equal(response.status, 400);
  assert.equal(r.calls.length, 0);
});

test('grant route returns 201 for a new grant and 200 for an existing one', async () => {
  const created = route({ user: owner, result: { ok: true, wasCreated: true, notified: true } });
  assert.equal((await created.mod.POST(req({ accountId: ACCOUNT, recipientUserId: RECIPIENT }))).status, 201);
  assert.deepEqual(created.calls[0], { accountId: ACCOUNT, recipientUserId: RECIPIENT, grantedByUserId: RECIPIENT });
  const existing = route({ user: owner, result: { ok: true, wasCreated: false, notified: true } });
  assert.equal((await existing.mod.POST(req({ accountId: ACCOUNT, recipientUserId: RECIPIENT }))).status, 200);
});

for (const [reason, status] of [['workspace_not_found', 404], ['workspace_not_eligible', 409], ['recipient_not_owner', 409], ['failed', 500]]) {
  test(`grant route maps ${reason} to ${status} with a friendly message`, async () => {
    const r = route({ user: owner, result: { ok: false, reason } });
    const response = await r.mod.POST(req({ accountId: ACCOUNT, recipientUserId: RECIPIENT }));
    assert.equal(response.status, status);
    assert.equal(typeof response.body.error, 'string');
    assert.doesNotMatch(response.body.error, /_/);
  });
}

test('grant email body sits in padded shell rows and always loads assets from the public site', async () => {
  const h = grantsModule({ env: { VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: 'preview-branch.vercel.app' } });
  try {
    await h.mod.grantPromotionalPro(input);
    const html = h.sent[0].msg.html;
    assert.match(html, /<tr><td class="px"[^>]*color:#D4C4B0[^>]*>[\s\S]*?Thanks for testing Song Room/);
    assert.doesNotMatch(html, /<p style=/);
    assert.match(html, /src="https:\/\/www\.song-room\.live\/marketing-assets\/songroom-logo-white\.png"/);
    assert.doesNotMatch(html, /preview-branch\.vercel\.app/);
  } finally { h.restore(); }
});
