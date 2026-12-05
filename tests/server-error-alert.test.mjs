import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

function loadTs(filename, stubs, consoleObj = console, env = {}) {
  const exports = {};
  const js = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const proc = { env };
  new Function('require', 'exports', 'console', 'process', js)(name => {
    assert.ok(Object.hasOwn(stubs, name), `Unexpected dependency: ${name}`); return stubs[name];
  }, exports, consoleObj, proc);
  return exports;
}

const PROD = { VERCEL_ENV: 'production', RESEND_API_KEY: 'key' };

function alertModule({ env = PROD, sendResult = { error: null }, afterImpl } = {}) {
  const sent = [];
  const scheduled = [];
  const warnings = [];
  const errors = [];
  const fakeConsole = { error: (...a) => errors.push(a), warn: (...a) => warnings.push(a), info() {} };
  const mod = loadTs('lib/serverErrorAlert.ts', {
    'next/server': { after: afterImpl ?? (fn => scheduled.push(fn)) },
    resend: { Resend: class { constructor() { this.emails = { send: async (msg, opts) => { sent.push({ msg, opts }); return sendResult; } }; } } },
    '@/lib/appOwner': { APP_OWNER_EMAIL: 'owner@example.test' },
    '@/lib/emailTemplates': {
      EMAIL_FROM: 'Song Room <noreply@example.test>',
      escapeHtml: s => String(s).replace(/</g, '&lt;'),
      paragraphHtml: s => `<p>${s}</p>`,
      renderEmailShell: o => `${o.headline}|${o.bodyHtml}|${o.cta.href}`,
    },
  }, fakeConsole, env);
  return { mod, sent, scheduled, warnings, errors, fakeConsole };
}

test('sends at most one alert per hour per instance, keyed by the hour', async () => {
  const { mod, sent } = alertModule();
  const at = new Date('2026-12-02T16:05:00Z');
  await mod.sendServerErrorAlert('[songs GET] error:', at);
  await mod.sendServerErrorAlert('[other] error:', new Date('2026-12-02T16:50:00Z'));
  assert.equal(sent.length, 1);
  assert.equal(sent[0].opts.idempotencyKey, 'server-error-alert/2026-12-02T16');
  assert.equal(sent[0].msg.to, 'owner@example.test');
  assert.match(sent[0].msg.text, /Where: \[songs GET\] error:/);
  await mod.sendServerErrorAlert('[songs GET] error:', new Date('2026-12-02T17:01:00Z'));
  assert.equal(sent.length, 2);
  assert.equal(sent[1].opts.idempotencyKey, 'server-error-alert/2026-12-02T17');
});

for (const env of [{}, { VERCEL_ENV: 'preview', RESEND_API_KEY: 'key' }, { ...PROD, SERVER_ERROR_ALERTS_ENABLED: 'false' }, { ...PROD, EMAIL_NOTIFICATIONS_ENABLED: 'false' }, { VERCEL_ENV: 'production' }]) {
  test(`sends nothing outside enabled Production (${JSON.stringify(env)})`, async () => {
    const { mod, sent } = alertModule({ env });
    await mod.sendServerErrorAlert('[x] error:');
    mod.installServerErrorAlerts();
    assert.equal(sent.length, 0);
  });
}

test('only a cleaned, short label reaches the email', () => {
  const { mod } = alertModule();
  assert.equal(mod.alertArea({ message: 'PRIVATE' }), 'Unlabelled server error');
  assert.equal(mod.alertArea('<script>x</script> user@example.com ?token=abc'), 'scriptx/script userexample.com');
  assert.ok(mod.alertArea('x'.repeat(200)).length <= 80);
});

test('the console hook keeps logging, schedules after the response, and never recurses', async () => {
  const { mod, scheduled, errors, sent, fakeConsole } = alertModule();
  mod.installServerErrorAlerts();
  fakeConsole.error('[feedback] submission failed', { code: '23505' });
  assert.equal(errors.length, 1);
  assert.equal(scheduled.length, 1);
  await scheduled[0]();
  assert.equal(sent.length, 1);
  assert.match(sent[0].msg.subject, /server error/);
});

test('the console hook still sends when called outside a request', async () => {
  const { mod, sent, fakeConsole } = alertModule({ afterImpl: () => { throw new Error('outside request scope'); } });
  mod.installServerErrorAlerts();
  fakeConsole.error('[startup] failed');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sent.length, 1);
});

test('a refused repeat key from another instance counts as sent for the hour', async () => {
  const { mod, sent, warnings } = alertModule({ sendResult: { error: { name: 'invalid_idempotent_request' } } });
  await mod.sendServerErrorAlert('[x] error:', new Date('2026-12-02T16:00:00Z'));
  await mod.sendServerErrorAlert('[x] error:', new Date('2026-12-02T16:30:00Z'));
  assert.equal(sent.length, 1);
  assert.equal(warnings.length, 0);
});

test('a failed submission is retried by a later error after a backoff', async () => {
  const { mod, sent, warnings } = alertModule({ sendResult: { error: { name: 'rate_limit_exceeded', message: 'PRIVATE' } } });
  await mod.sendServerErrorAlert('[x] error:', new Date('2026-12-02T16:00:00Z'));
  await mod.sendServerErrorAlert('[x] error:', new Date('2026-12-02T16:02:00Z'));
  assert.equal(sent.length, 1);
  await mod.sendServerErrorAlert('[x] error:', new Date('2026-12-02T16:10:00Z'));
  assert.equal(sent.length, 2);
  assert.doesNotMatch(JSON.stringify(warnings), /PRIVATE|rate_limit/);
});

test('health check reports only ok or error, never details', async () => {
  const errors = [];
  for (const [dbError, status, body] of [[null, 200, 'ok'], [{ message: 'PRIVATE-DB' }, 503, 'error']]) {
    const route = loadTs('app/api/health/route.ts', {
      'next/server': { NextResponse: { json: (b, init) => Response.json(b, init) } },
      '@/lib/supabaseServer': { supabaseServer: { from: () => ({ select: () => ({ limit: async () => ({ error: dbError }) }) }) } },
    }, { error: (...a) => errors.push(a) });
    const response = await route.GET();
    assert.equal(response.status, status);
    assert.equal(response.headers.get('cache-control'), 'no-store, max-age=0');
    const json = await response.json();
    assert.deepEqual(json, { status: body, database: body });
  }
  assert.doesNotMatch(JSON.stringify(errors), /PRIVATE/);
  assert.equal(errors.length, 1);
});

test('Node warnings and other non-errors written to stderr do not alert', () => {
  const { mod, scheduled, errors, fakeConsole } = alertModule();
  mod.installServerErrorAlerts();
  fakeConsole.error('(node:7) ExperimentalWarning: vm.USE_MAIN_CONTEXT_DEFAULT_LOADER is an experimental feature\n(Use `node --trace-warnings ...` to show where the warning was created)');
  fakeConsole.error('(node:12) [DEP0040] DeprecationWarning: The `punycode` module is deprecated.');
  fakeConsole.error('(node:3) MaxListenersExceededWarning: Possible EventEmitter memory leak detected.');
  fakeConsole.error('Warning: something non-fatal');
  assert.equal(errors.length, 4, 'warnings are still logged');
  assert.equal(scheduled.length, 0);
  fakeConsole.error('(node:7) UnhandledPromiseRejection: real failure');
  fakeConsole.error('[songs GET] error:', new Error('boom'));
  assert.equal(scheduled.length, 2, 'real errors still alert');
});

test('isNonErrorLog only matches warnings', () => {
  const { mod } = alertModule();
  assert.equal(mod.isNonErrorLog('(node:7) ExperimentalWarning: x'), true);
  assert.equal(mod.isNonErrorLog('[feedback] Warning handler failed'), false);
  assert.equal(mod.isNonErrorLog(new Error('Warning: x')), false);
  assert.equal(mod.isNonErrorLog(undefined), false);
});
