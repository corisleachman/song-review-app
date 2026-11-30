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
  new Function('require', 'exports', source)(name => stubs[name] ?? require(name), exports);
  return exports;
}

const owner = load('lib/appOwner.ts');

test('only the confirmed application owner email passes the owner gate', () => {
  assert.equal(owner.isAppOwner({ email: ' CorisLeachman@googlemail.com ', emailConfirmed: true }), true);
  assert.equal(owner.isAppOwner({ email: 'corisleachman@googlemail.com', emailConfirmed: false }), false);
  assert.equal(owner.isAppOwner({ email: 'someone@example.test', emailConfirmed: true }), false);
  assert.equal(owner.isAppOwner(null), false);
});

function alertModule(env) {
  const sent = [];
  const scheduled = [];
  const saved = { ...process.env };
  Object.assign(process.env, { RESEND_API_KEY: 'test-key', VERCEL_ENV: 'production', EMAIL_NOTIFICATIONS_ENABLED: '', OWNER_SIGNUP_ALERTS_ENABLED: '' }, env);
  const mod = load('lib/ownerSignupAlert.ts', {
    'next/server': { after: fn => scheduled.push(fn) },
    resend: { Resend: class { constructor() { this.emails = { send: async (msg, opts) => { sent.push({ msg, opts }); return { data: { id: 'x' }, error: null }; } }; } } },
    '@/lib/appOwner': owner,
    '@/lib/emailTemplates': load('lib/emailTemplates.ts', { '@/lib/emailArtworkUrl': {} }),
  });
  return { mod, sent, scheduled, restore: () => { process.env = saved; } };
}

const alert = { userId: 'user-1', email: 'new@example.test', displayName: 'New <Person>', createdAt: '2026-11-30T15:00:00Z' };

test('production alert goes once to the owner with an idempotency key and escaped details', async () => {
  const h = alertModule({});
  try {
    h.mod.scheduleOwnerSignupAlert(alert);
    assert.equal(h.scheduled.length, 1);
    await h.scheduled[0]();
    assert.equal(h.sent.length, 1);
    assert.equal(h.sent[0].msg.to, 'corisleachman@googlemail.com');
    assert.equal(h.sent[0].opts.idempotencyKey, 'owner-signup/user-1');
    assert.match(h.sent[0].msg.html, /New &lt;Person&gt;/);
    assert.doesNotMatch(h.sent[0].msg.html, /New <Person>/);
    assert.match(h.sent[0].msg.text, /new@example\.test/);
  } finally { h.restore(); }
});

for (const env of [{ VERCEL_ENV: 'preview' }, { VERCEL_ENV: 'development' }, { EMAIL_NOTIFICATIONS_ENABLED: 'false' }, { OWNER_SIGNUP_ALERTS_ENABLED: 'false' }]) {
  test(`no alert is scheduled when ${JSON.stringify(env)}`, () => {
    const h = alertModule(env);
    try { h.mod.scheduleOwnerSignupAlert(alert); assert.equal(h.scheduled.length, 0); } finally { h.restore(); }
  });
}

test('signup alert body sits in padded shell rows', () => {
  const h = alertModule({});
  try {
    const { html } = h.mod.buildOwnerSignupAlertEmail(alert, 'https://www.song-room.live');
    assert.match(html, /<tr><td class="px"[^>]*color:#D4C4B0[^>]*>[\s\S]*?Email: new@example\.test/);
    assert.doesNotMatch(html, /<p style=/);
  } finally { h.restore(); }
});
