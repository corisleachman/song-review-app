import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function read(relativePath) {
  return readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

function compactSql(relativePath) {
  return read(relativePath).replace(/\s+/g, ' ').trim();
}

function assertIncludesAll(source, expected, context) {
  for (const value of expected) {
    assert.ok(source.includes(value), `${context}: missing ${JSON.stringify(value)}`);
  }
}

function assertOrdered(source, expected, context) {
  let previousIndex = -1;

  for (const value of expected) {
    const currentIndex = source.indexOf(value, previousIndex + 1);
    assert.ok(currentIndex > previousIndex, `${context}: expected ${JSON.stringify(value)} in order`);
    previousIndex = currentIndex;
  }
}

test('response headers enforce a route-aware CSP without changing embed framing', async () => {
  const configPath = path.join(repoRoot, 'next.config.js');
  const previousSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  let headerRules;

  try {
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    delete require.cache[require.resolve(configPath)];
    const nextConfig = require(configPath);
    headerRules = await nextConfig.headers();
  } finally {
    if (previousSiteKey === undefined) {
      delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    } else {
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = previousSiteKey;
    }
    delete require.cache[require.resolve(configPath)];
  }

  const standardRule = headerRules.find((rule) => rule.source === '/((?!embed).*)');
  const embedRule = headerRules.find((rule) => rule.source === '/embed/:path*');
  const authConfirmRule = headerRules.find((rule) => rule.source === '/auth/confirm');
  const authContinueRule = headerRules.find((rule) => rule.source === '/auth/continue');
  const authCheckEmailRule = headerRules.find((rule) => rule.source === '/auth/check-email');

  assert.ok(standardRule, 'standard security header rule is missing');
  assert.ok(embedRule, 'embed security header rule is missing');
  assert.ok(authConfirmRule, 'auth confirmation header rule is missing');
  assert.ok(authContinueRule, 'auth continuation header rule is missing');
  assert.ok(authCheckEmailRule, 'check-email header rule is missing');

  const standardHeaders = new Map(standardRule.headers.map(({ key, value }) => [key, value]));
  const embedHeaders = new Map(embedRule.headers.map(({ key, value }) => [key, value]));
  const standardPolicy = standardHeaders.get('Content-Security-Policy') ?? '';
  const embedPolicy = embedHeaders.get('Content-Security-Policy') ?? '';

  assertIncludesAll(standardPolicy, [
    "default-src 'self';",
    "base-uri 'self';",
    "object-src 'none';",
    "frame-ancestors 'none';",
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com;",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;",
    'https://fonts.gstatic.com',
    'https://raw.githubusercontent.com',
    'https://corisleachman.github.io',
    'https://*.googleusercontent.com',
    'supabase.co',
    'report-uri /api/csp-report;',
    'report-to csp-endpoint;',
  ], 'standard enforced CSP');
  assert.match(
    standardPolicy,
    /img-src [^;]*https:\/\/www\.googletagmanager\.com[^;]*;/u,
    'standard CSP should allow the Google Tag Manager image beacon',
  );
  assert.equal(standardHeaders.get('Reporting-Endpoints'), 'csp-endpoint="/api/csp-report"');
  assert.equal(standardHeaders.get('X-Frame-Options'), 'DENY');
  assert.equal(standardHeaders.has('Content-Security-Policy-Report-Only'), false);
  assert.doesNotMatch(standardPolicy, /challenges\.cloudflare\.com/u);

  assert.match(embedPolicy, /frame-ancestors \*;/u);
  assert.match(
    embedPolicy,
    /img-src [^;]*https:\/\/www\.googletagmanager\.com[^;]*;/u,
    'embed CSP should allow the Google Tag Manager image beacon',
  );
  assert.equal(embedHeaders.has('Content-Security-Policy-Report-Only'), false);
  assert.equal(embedHeaders.has('X-Frame-Options'), false);

  for (const rule of [authConfirmRule, authContinueRule, authCheckEmailRule]) {
    const headers = new Map(rule.headers.map(({ key, value }) => [key, value]));
    assert.equal(headers.get('Cache-Control'), 'no-store, max-age=0');
    assert.equal(headers.get('Referrer-Policy'), 'no-referrer');
  }
});

test('Turnstile CSP sources appear only when its public site key is configured', async () => {
  const configPath = path.join(repoRoot, 'next.config.js');
  const previousSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  try {
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = '1x00000000000000000000AA';
    delete require.cache[require.resolve(configPath)];
    const turnstileConfig = require(configPath);
    const headerRules = await turnstileConfig.headers();

    const standardRule = headerRules.find(candidate => candidate.source === '/((?!embed).*)');
    const embedRule = headerRules.find(candidate => candidate.source === '/embed/:path*');
    const standardPolicy = standardRule?.headers.find(
      header => header.key === 'Content-Security-Policy',
    )?.value ?? '';
    const embedPolicy = embedRule?.headers.find(
      header => header.key === 'Content-Security-Policy',
    )?.value ?? '';

    assert.match(standardPolicy, /script-src [^;]*https:\/\/challenges\.cloudflare\.com[^;]*;/u);
    assert.match(standardPolicy, /frame-src https:\/\/challenges\.cloudflare\.com;/u);
    assert.doesNotMatch(standardPolicy, /frame-src 'none'/u);
    assert.doesNotMatch(embedPolicy, /challenges\.cloudflare\.com/u);
    assert.match(embedPolicy, /frame-src 'none';/u);
  } finally {
    if (previousSiteKey === undefined) {
      delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    } else {
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = previousSiteKey;
    }
    delete require.cache[require.resolve(configPath)];
  }
});

test('CSP reporting endpoint bounds input and logs only sanitized fields', () => {
  const route = read('app/api/csp-report/route.ts');

  assertIncludesAll(route, [
    'const MAX_REPORT_BYTES = 16 * 1024',
    'const MAX_REPORTS_PER_REQUEST = 10',
    "'application/csp-report'",
    "'application/reports+json'",
    'return url.origin.slice(0, 500)',
    "console.warn('[csp-report]', JSON.stringify(report))",
    "'Cache-Control': 'no-store'",
  ], 'CSP report safeguards');
  assertOrdered(route, [
    "request.headers.get('content-length')",
    'declaredLength > MAX_REPORT_BYTES',
    'const rawBody = await request.text()',
    "Buffer.byteLength(rawBody, 'utf8') > MAX_REPORT_BYTES",
    'JSON.parse(rawBody)',
  ], 'CSP report request validation');
  assert.doesNotMatch(
    route,
    /console\.warn\([^\n]*(?:original-policy|script-sample|request\.headers)/u,
  );
});

test('auth middleware applies to pages but skips APIs and static files', () => {
  const middleware = read('middleware.ts');
  const literal = middleware.match(/matcher:\s*\[\s*'((?:\\.|[^'])+)'/u)?.[1];

  assert.ok(literal, 'middleware matcher literal could not be found');

  const matcher = new RegExp(`^${literal.replaceAll('\\\\', '\\')}$`);
  const cases = new Map([
    ['/', true],
    ['/dashboard', true],
    ['/songs/song-id', true],
    ['/settings/profile', true],
    ['/api/dashboard', false],
    ['/_next/static/chunks/app.js', false],
    ['/_next/image', false],
    ['/favicon.ico', false],
    ['/icon.svg', false],
    ['/assets/demo.track.mp3', false],
    ['/cookie-consent.js', false],
  ]);

  for (const [pathname, expected] of cases) {
    assert.equal(matcher.test(pathname), expected, `unexpected matcher result for ${pathname}`);
  }
});

test('shared auth boundary is session-backed, allowlisted, sealed, and default-off', () => {
  const middleware = read('middleware.ts');
  const destination = read('lib/authDestination.ts');
  const intent = read('lib/authIntentCore.ts');
  const featureFlag = read('lib/authFeatureFlags.ts');
  const confirmation = read('app/auth/confirm/route.ts');
  const continuation = read('app/auth/continue/route.ts');
  const callback = read('app/auth/callback/route.ts');

  assertIncludesAll(middleware, [
    "process.env.NODE_ENV !== 'production'",
    "process.env.PLAYWRIGHT_ALLOW_LEGACY_AUTH === 'true'",
    'supabase.auth.getClaims()',
    'normalizeAuthDestination',
    "'/auth/check-email'",
  ], 'middleware auth boundary');
  assert.doesNotMatch(middleware, /supabase\.auth\.(?:getSession|getUser)\(\)/u);
  assertIncludesAll(destination, [
    "candidate.startsWith('//')",
    "kind: 'dashboard', path: '/dashboard'",
    "kind: 'invite'",
    "kind: 'paid_plan'",
    "kind: 'protected_route'",
  ], 'auth destination allowlist');
  assertIncludesAll(intent, [
    "createCipheriv('aes-256-gcm'",
    "createDecipheriv('aes-256-gcm'",
    'timingSafeEqual',
    'AUTH_INTENT_TTL_SECONDS',
  ], 'sealed auth intent');
  assert.match(
    featureFlag,
    /process\.env\.EMAIL_PASSWORD_AUTH_ENABLED\?\.trim\(\)\.toLowerCase\(\) === 'true'/u,
  );
  assertIncludesAll(confirmation, [
    'isEmailPasswordAuthEnabled()',
    'supabase.auth.verifyOtp',
    'invalid_confirmation',
    "response.headers.set('Referrer-Policy', 'no-referrer')",
  ], 'email confirmation boundary');
  assertIncludesAll(continuation, [
    'getCurrentAuthenticatedUser()',
    'authIntentEmailMatches',
    "destinationKind !== 'invite' && destinationKind !== 'recovery'",
    'bootstrapAccountForUser(user, undefined, intent?.referralCode)',
  ], 'auth continuation boundary');
  assert.doesNotMatch(callback, /error\.message|searchParams\.set\('message'/u);
});

test('workspace invite emails build links from the request origin', () => {
  const route = read('app/api/workspace/invites/route.ts');
  const requestOriginCalls = route.match(
    /buildInviteLink\([^)]*req\.nextUrl\.origin\)/gu
  ) ?? [];

  assert.match(
    route,
    /new URL\(`\/invite\/\$\{encodeURIComponent\(inviteToken\)\}`, requestOrigin\)\.toString\(\)/u
  );
  assert.equal(requestOriginCalls.length, 2, 'new and repeated invites must use the request origin');
  assert.doesNotMatch(route, /localhost(?::\d+)?/iu);
});

test('referral links build full URLs from the request origin', () => {
  const routes = [
    read('app/api/referrals/code/route.ts'),
    read('app/api/referrals/summary/route.ts'),
  ];

  for (const route of routes) {
    assertIncludesAll(route, [
      'export async function GET(req: NextRequest)',
      '`/r/${encodeURIComponent(code.code)}`',
      'req.nextUrl.origin',
      '.toString()',
    ], 'referral request-origin URL');
    assert.doesNotMatch(route, /NEXT_PUBLIC_APP_URL/u);
  }

  const entryRoute = read('app/r/[code]/route.ts');
  assertIncludesAll(entryRoute, [
    "const destination = new URL('/', request.nextUrl.origin)",
    "destination.searchParams.set('ref', code)",
    'NextResponse.redirect(destination, { status: 302 })',
  ], 'referral entry redirect');
  assert.doesNotMatch(entryRoute, /NEXT_PUBLIC_APP_URL/u);
});

test('pending workspace invites preserve Google and add gated Email account entry', () => {
  const actions = read('app/invite/[token]/InviteActions.tsx');
  const page = read('app/invite/[token]/page.tsx');
  const login = read('app/login/page.tsx');
  const invites = read('lib/accountInvites.ts');

  assertIncludesAll(actions, [
    'supabase.auth.signInWithOAuth({',
    "provider: 'google'",
    'Continue with Google',
    'emailAuthEnabled',
    "handleEmailEntry('login')",
    "handleEmailEntry('signup')",
    'Log in with email',
    'Create account with email',
    'we&apos;ll create your account automatically',
    'handleSwitchAccount',
    'supabase.auth.signOut()',
    'clearAuth()',
    'clearIdentity()',
    "setActionState('signed_out')",
    'Sign out and continue',
  ], 'invite account entry');
  assertIncludesAll(page, [
    'isEmailPasswordAuthReady()',
    'Continue with Google or Email using the invited email address',
    'emailAuthEnabled={emailAuthEnabled}',
  ], 'invite feature boundary');
  assertIncludesAll(login, [
    "requestedDestination.kind === 'invite'",
    "fetch(`/api/invites/${encodeURIComponent(token)}`",
    'readOnly={isInviteDestination}',
    'This address comes from the invite and can’t be changed here.',
    "isInviteDestination && inviteEmailStatus !== 'ready'",
  ], 'invite email lock');
  assertIncludesAll(invites, [
    'const INVITE_TOKEN_PATTERN =',
    'if (!isValidInviteToken(normalizedInviteToken)) return null;',
    ".eq('invite_token', normalizedInviteToken)",
  ], 'invite token validation');
  assert.doesNotMatch(actions, /signInWithPassword|invite-password/u);
});

test('sealed referral attribution survives cross-browser email confirmation', () => {
  const continuation = read('app/auth/continue/route.ts');
  const bootstrap = read('lib/bootstrapAccount.ts');

  assertIncludesAll(continuation, [
    'intent?.referralCode',
    'bootstrapAccountForUser(user, undefined, intent?.referralCode)',
  ], 'sealed referral handoff');
  assertIncludesAll(bootstrap, [
    'sealedReferralCode?.trim()',
    'refCode ??= cookieRefCode',
    'await attributeReferralOnSignup({',
    'cookieStore.delete(REFERRAL_COOKIE_NAME)',
  ], 'referral bootstrap');
  assert.doesNotMatch(bootstrap, /void attributeReferralOnSignup/u);
});

test('authenticated playlist access stays inside the active workspace', () => {
  const access = read('lib/playlistAccess.ts');

  assertIncludesAll(access, [
    "const accountId = resolved.identity.workspaceId",
    ".select('id, account_id, title, is_public, image_url')",
    "data.account_id !== accountId",
    "return { error: 'notfound', accountId, userId }",
  ], 'playlist workspace boundary');
});

test('playlist cover uploads validate size and type before buffering or decoding', () => {
  const route = read('app/api/playlists/[id]/image/route.ts');
  const page = read('app/playlists/[id]/page.tsx');

  assertIncludesAll(route, [
    'const IMAGE_MAX_BYTES = 5 * 1024 * 1024',
    'const IMAGE_MAX_REQUEST_BYTES = IMAGE_MAX_BYTES + 1024 * 1024',
    'const IMAGE_MAX_INPUT_PIXELS = 40_000_000',
    "new Set(['image/jpeg', 'image/png', 'image/webp'])",
    "failOn: 'error'",
    'limitInputPixels: IMAGE_MAX_INPUT_PIXELS',
  ], 'playlist cover upload limits');
  assertOrdered(route, [
    "const contentLength = Number(req.headers.get('content-length') ?? 0)",
    'contentLength > IMAGE_MAX_REQUEST_BYTES',
    'const formData = await req.formData()',
  ], 'playlist request size validation');
  assertOrdered(route, [
    'file.size === 0 || file.size > IMAGE_MAX_BYTES',
    '!ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase())',
    'Buffer.from(await file.arrayBuffer())',
    'sharp(rawBuffer, {',
  ], 'playlist file validation');
  assert.match(page, /accept="image\/jpeg,image\/png,image\/webp"/u);
  assertOrdered(page, [
    'getPlaylistCoverValidationError(file)',
    'setCoverUploading(true)',
    'new FormData()',
  ], 'playlist client validation');
  assert.doesNotMatch(page, /URL\.createObjectURL/u);
  assertIncludesAll(page, [
    'role="alertdialog"',
    'useDialogFocus(Boolean(coverError), closeCoverError, coverErrorDialogRef)',
    'That image wasn’t uploaded',
    'Your current cover is unchanged.',
    'Choose another image',
  ], 'playlist cover error dialog');
});

test('audio upload policy binds supported extensions to MIME types and file signatures', async () => {
  const policy = await import(pathToFileURL(path.join(repoRoot, 'lib/audioUploadPolicy.mjs')).href);
  const asciiBytes = (value, size = value.length) => {
    const bytes = new Uint8Array(size);
    bytes.set(new TextEncoder().encode(value));
    return bytes;
  };

  assert.deepEqual(
    policy.validateAudioUploadMetadata({
      fileName: 'rough mix.MP3',
      fileSize: 1024,
      contentType: 'audio/mpeg',
    }),
    {
      ok: true,
      normalizedFile: { displayName: 'rough mix.MP3', extension: 'mp3' },
      uploadContentType: 'audio/mpeg',
    },
  );
  assert.equal(
    policy.validateAudioUploadMetadata({
      fileName: 'mix.wav',
      fileSize: 1024,
      contentType: 'audio/x-wav',
    }).uploadContentType,
    'audio/wav',
  );
  assert.equal(
    policy.validateAudioUploadMetadata({
      fileName: 'mix.flac',
      fileSize: 1024,
      contentType: '',
    }).uploadContentType,
    'audio/flac',
  );
  assert.equal(
    policy.validateAudioUploadMetadata({
      fileName: 'not-a-track.mp4',
      fileSize: 1024,
      contentType: 'audio/mp4',
    }).reason,
    'unsupported_extension',
  );
  assert.equal(
    policy.validateAudioUploadMetadata({
      fileName: 'renamed.txt.mp3',
      fileSize: 1024,
      contentType: 'text/plain',
    }).reason,
    'mime_mismatch',
  );
  assert.equal(
    policy.validateAudioUploadMetadata({
      fileName: 'too-large.wav',
      fileSize: policy.MAX_AUDIO_SIZE_BYTES + 1,
      contentType: 'audio/wav',
    }).reason,
    'too_large',
  );

  const wav = asciiBytes('RIFF0000WAVE');
  const m4a = asciiBytes('\u0000\u0000\u0000\u0018ftypM4A ', 24);
  const ogg = asciiBytes('OggS', 64);
  ogg[4] = 0;
  ogg.set(new TextEncoder().encode('OpusHead'), 28);

  assert.equal(policy.matchesAudioFileSignature('mp3', Uint8Array.from([0xff, 0xfb, 0x90, 0x64])), true);
  assert.equal(policy.matchesAudioFileSignature('wav', wav), true);
  assert.equal(policy.matchesAudioFileSignature('m4a', m4a), true);
  assert.equal(policy.matchesAudioFileSignature('aac', Uint8Array.from([0xff, 0xf1, 0x50, 0x80])), true);
  assert.equal(policy.matchesAudioFileSignature('aac', asciiBytes('ADIF')), true);
  assert.equal(policy.matchesAudioFileSignature('flac', asciiBytes('fLaC')), true);
  assert.equal(policy.matchesAudioFileSignature('ogg', ogg), true);
  assert.equal(policy.matchesAudioFileSignature('aiff', asciiBytes('FORM0000AIFF')), true);
  for (const extension of ['aif', 'aiff', 'AIF', 'AIFF']) {
    assert.equal(policy.validateAudioUploadMetadata({
      fileName: `mix.${extension}`, fileSize: 1024, contentType: 'audio/aiff',
    }).reason, 'aiff_unavailable');
  }
  assert.equal(policy.validateAudioUploadMetadata({
    fileName: 'renamed.mp3', fileSize: 1024, contentType: 'audio/aiff',
  }).reason, 'mime_mismatch');
  assert.equal(policy.getAudioUploadContentType('aiff', 'audio/aiff'), 'audio/aiff');
  assert.equal(policy.AUDIO_UPLOAD_ACCEPT, '.mp3,.wav,.m4a,.aac,.flac,.ogg');
  assert.equal(policy.matchesAudioFileSignature('mp3', asciiBytes('this is not audio')), false);
  assert.equal(policy.matchesAudioFileSignature('ogg', asciiBytes('OggS\u0000not audio', 32)), false);
});

test('signed audio uploads continue to server verification when displayed progress reaches 100%', async () => {
  const { uploadAudioToSignedUrl } = await import(
    pathToFileURL(path.join(repoRoot, 'lib/signedAudioUpload.mjs')).href
  );

  class FakeEventTarget {
    listeners = new Map();

    addEventListener(type, listener) {
      this.listeners.set(type, listener);
    }

    emit(type, event = {}) {
      this.listeners.get(type)?.(event);
    }
  }

  class FakeRequest extends FakeEventTarget {
    upload = new FakeEventTarget();
    status = 0;

    open(method, url) {
      this.method = method;
      this.url = url;
    }

    setRequestHeader(name, value) {
      this.header = [name, value];
    }

    send(file) {
      this.file = file;
    }
  }

  const request = new FakeRequest();
  const progress = [];
  const diagnostics = [];
  const upload = uploadAudioToSignedUrl(
    {
      file: { name: 'mix.aiff' },
      uploadUrl: 'https://storage.test/upload',
      contentType: 'audio/aiff',
      onProgress: (loaded, total) => progress.push([loaded, total]),
    },
    {
      createRequest: () => request,
      responseGraceMs: 40,
      onDiagnostic: (event, details) => diagnostics.push({ event, ...details }),
    },
  );

  request.upload.emit('progress', { lengthComputable: true, loaded: 995, total: 1000 });
  await new Promise(resolve => setTimeout(resolve, 30));
  request.upload.emit('progress', { lengthComputable: true, loaded: 1000, total: 1000 });
  const completion = await Promise.race([
    upload.then(() => 'upload'),
    new Promise(resolve => setTimeout(() => resolve('timeout'), 25)),
  ]);

  assert.equal(request.method, 'PUT');
  assert.equal(request.url, 'https://storage.test/upload');
  assert.deepEqual(request.header, ['Content-Type', 'audio/aiff']);
  assert.deepEqual(progress, [[995, 1000], [1000, 1000]]);
  assert.equal(completion, 'upload');
  assert.deepEqual(diagnostics.map(entry => entry.event), [
    'started', 'displayed_completion', 'response_grace_started', 'response_grace_elapsed',
  ]);
  assert.ok(diagnostics.every(entry => Object.values(entry).every(
    value => typeof value === 'number' || !value.includes('storage.test') && !value.includes('mix.aiff'),
  )));
});

test('signed audio uploads still reject failed Storage responses', async () => {
  const { uploadAudioToSignedUrl } = await import(
    pathToFileURL(path.join(repoRoot, 'lib/signedAudioUpload.mjs')).href
  );

  class FakeEventTarget {
    listeners = new Map();

    addEventListener(type, listener) {
      this.listeners.set(type, listener);
    }

    emit(type, event = {}) {
      this.listeners.get(type)?.(event);
    }
  }

  class FakeRequest extends FakeEventTarget {
    upload = new FakeEventTarget();
    status = 403;
    open() {}
    setRequestHeader() {}
    send() {}
  }

  const request = new FakeRequest();
  const upload = uploadAudioToSignedUrl(
    { file: {}, uploadUrl: 'https://storage.test/upload', contentType: 'audio/mpeg' },
    { createRequest: () => request, responseGraceMs: 5 },
  );

  request.emit('load');
  await assert.rejects(upload, /Upload failed/u);
});

test('audio upload routes reject malformed metadata and inspect stored bytes before finalizing', () => {
  const createRoute = read('app/api/versions/create/route.ts');
  const finalizeRoute = read('app/api/versions/[versionId]/finalize/route.ts');
  const migration = compactSql('supabase/migrations/20260903163658_audio_upload_bucket_restrictions.sql');
  const signedUpload = read('lib/signedAudioUpload.mjs');
  const clients = [
    read('app/upload/page.tsx'),
    read('app/songs/[id]/upload/page.tsx'),
    read('app/songs/[id]/versions/[versionId]/page.tsx'),
  ];

  assertIncludesAll(createRoute, [
    "validation.reason === 'aiff_unavailable'",
    'AIFF_UPLOAD_UNAVAILABLE_MESSAGE',
    'Upload details must be valid JSON.',
    'validateAudioUploadMetadata({',
    'contentType: fileType',
    'uploadContentType',
  ], 'audio upload allocation validation');
  for (const client of clients) {
    assert.ok(client.includes('accept={AUDIO_UPLOAD_ACCEPT}'));
    assert.ok(client.includes("validation.reason === 'aiff_unavailable'"));
    assert.ok(client.includes('AIFF_UPLOAD_UNAVAILABLE_MESSAGE'));
    assert.ok(!client.includes('AIF, or AIFF'));
  }
  assertOrdered(createRoute, [
    'payload = await req.json()',
    'validateAudioUploadMetadata({',
    "createSignedUploadUrl(filePath)",
  ], 'audio upload allocation order');

  assertIncludesAll(finalizeRoute, [
    '.createSignedUrl(filePath, 60)',
    'fetchAudioSignaturePrefix(data.signedUrl, Math.min(actualSize, AUDIO_SIGNATURE_BYTES), { trace })',
    'matchesAudioFileSignature(normalizedFile.extension, signatureBytes)',
    'The uploaded object does not match its audio file type.',
  ], 'stored audio inspection');
  assertOrdered(finalizeRoute, [
    'const actualSize',
    'const storedContentType',
    'readStoredAudioSignature(filePath, actualSize, trace)',
    'matchesAudioFileSignature(normalizedFile.extension, signatureBytes)',
    "supabaseServer.rpc('finalize_song_version_upload'",
  ], 'audio finalization validation order');
  assertIncludesAll(finalizeRoute, [
    "process.env.VERCEL_ENV === 'preview'",
    "req.headers.get('X-Song-Room-Upload-Debug') === '1'",
    'JSON.stringify({ stage, elapsedMs: Date.now() - startedAt })',
  ], 'explicit Preview-only finalizer diagnostics');

  assertIncludesAll(migration, [
    'file_size_limit = 209715200',
    "allowed_mime_types = ARRAY[",
    "'audio/mpeg'",
    "'audio/x-wav'",
    "'audio/m4a'",
    "'audio/x-aac'",
    "'audio/x-flac'",
    "'application/ogg'",
    "'audio/x-aiff'",
    "WHERE id = 'song-files'",
  ], 'audio storage bucket restrictions');

  assertIncludesAll(signedUpload, [
    'SIGNED_UPLOAD_RESPONSE_GRACE_MS = 15_000',
    "xhr.upload.addEventListener('progress'",
    "xhr.upload.addEventListener('load', startResponseTimer)",
    'Math.round((event.loaded / event.total) * 100) >= 100',
    "diagnose('response_grace_elapsed')",
    "get('uploadDebug') !== '1'",
    "xhr.setRequestHeader('Content-Type', contentType)",
  ], 'signed audio upload response recovery');

  for (const client of clients) {
    assertIncludesAll(client, [
      'fileType:',
      'uploadContentType',
      'uploadAudioToSignedUrl({',
    ], 'audio upload client metadata');
  }
});

test('feedback and initial cookie consent clear the player while preferences live in settings', () => {
  const dashboard = read('app/dashboard/page.tsx');
  const dashboardCss = read('app/dashboard/dashboard.module.css');
  const appShell = read('components/AppShell.tsx');
  const appSidebar = read('components/AppSidebar.tsx');
  const feedback = read('components/BetaFeedback.tsx');
  const feedbackCss = read('components/BetaFeedback.module.css');
  const cookieController = read('public/cookie-consent.js');
  const cookieCss = read('public/cookie-consent.css');
  const settingsLayout = read('app/settings/layout.tsx');
  const privacySettings = read('app/settings/privacy/page.tsx');

  assertIncludesAll(dashboard, [
    'const miniPlayerRef = useRef<HTMLDivElement>(null)',
    "root.style.setProperty('--tsr-player-safe-area', `${height}px`)",
    "root.style.removeProperty('--tsr-player-safe-area')",
    'new ResizeObserver(updatePlayerSafeArea)',
    '<div ref={miniPlayerRef} className={styles.miniPlayer}>',
  ], 'dashboard player safe area');
  const playSongStart = dashboard.indexOf('async function playSong');
  const queueSeed = dashboard.indexOf('queueRef.current = queue;', playSongStart);
  const firstPlayingIdUpdate = dashboard.indexOf('setPlayingId(song.id);', playSongStart);
  assert.ok(
    playSongStart >= 0 && queueSeed > playSongStart && queueSeed < firstPlayingIdUpdate,
    'the queue must exist before the first playingId render so the mini player can be measured'
  );
  assert.match(
    feedbackCss,
    /bottom:\s*calc\(var\(--tsr-player-safe-area, 0px\) \+ (?:16|22)px\)/u
  );
  assert.match(feedbackCss, /\.wrap\s*\{[^}]*right:\s*22px;/u);
  assert.doesNotMatch(feedback, /usePathname|onPlayerRoute|styles\.left/u);
  assert.doesNotMatch(feedbackCss, /\.wrap\.left/u);
  assert.match(
    cookieCss,
    /bottom:\s*calc\(var\(--tsr-player-safe-area, 0px\) \+ (?:8|10|12|18)px\)/u
  );
  assert.match(dashboardCss, /\.miniPlayer\s*\{[^}]*left:\s*76px;/u);
  assert.match(
    dashboardCss,
    /@media \(max-width:\s*768px\)\s*\{\s*\.miniPlayer\s*\{[^}]*left:\s*0;/u
  );
  assert.doesNotMatch(appShell, /data-tsr-app-shell/u);
  assert.doesNotMatch(appSidebar, /label: 'Cookie settings'|handleCookieSettings/u);
  assert.doesNotMatch(cookieController, /SETTINGS_ID|showSettingsButton|className = 'tsr-cookie-settings'/u);
  assert.doesNotMatch(cookieCss, /\.tsr-cookie-settings/u);
  assertIncludesAll(cookieController, [
    "const OPEN_SETTINGS_EVENT = 'tsr:open-cookie-settings'",
    'window.addEventListener(OPEN_SETTINGS_EVENT, showBanner)',
  ], 'cookie settings event controller');
  assert.match(settingsLayout, /label: 'Privacy & cookies'.*href: '\/settings\/privacy'/u);
  assertIncludesAll(privacySettings, [
    "const OPEN_COOKIE_SETTINGS_EVENT = 'tsr:open-cookie-settings'",
    'window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))',
    '<h2>Privacy & cookies</h2>',
    'Cookie settings',
  ], 'settings-only cookie preference control');
});

test('song review keeps waveform seeking separate from the comments workspace', () => {
  const page = read('app/songs/[id]/versions/[versionId]/page.tsx');
  const panel = read('app/songs/[id]/versions/[versionId]/VersionCommentsPanel.tsx');
  const styles = read('app/songs/[id]/versions/[versionId]/version.module.css');
  const feedback = read('components/BetaFeedback.tsx');

  assertIncludesAll(page, [
    "import BetaBanner from '@/components/BetaBanner'",
    '<BetaBanner />',
    '<VersionCommentsPanel',
    'onClick={startCommentAtCurrentTime}',
    'Tap the waveform to seek through the track.',
    'Comments <span>{threads.length}</span>',
    'role="slider"',
    'aria-label="Song position"',
    "event.key === 'ArrowLeft'",
    "event.key === 'ArrowRight'",
    "searchParams.get('threadId')",
    "searchParams.get('focus')",
    "focus === 'threads'",
    "fetch('/api/threads/create'",
    "fetch('/api/threads/reply'",
    '`/api/actions/by-song/${songId}`',
    "window.confirm('Discard your unfinished comment?')",
    "delivery_status: 'sending'",
    'optimistic-thread-',
    'optimistic-reply-',
    'setReplyText(commentText)',
    "root.style.setProperty('--tsr-player-safe-area', `${height}px`)",
    '<nav ref={mobileBottomNavRef} className={styles.mobileBottomNav}>',
  ], 'song review comments integration');
  assert.doesNotMatch(page, /ws\.on\(['"]click['"]/u);
  assert.doesNotMatch(page, /floatingCommentBox/u);

  assertIncludesAll(panel, [
    "role={isCompact ? 'dialog' : 'complementary'}",
    'aria-modal={isCompact ? true : undefined}',
    'Add the first comment',
    'Reply in thread',
    'Start separate comment',
    '+ Mark as action',
    'Sending…',
  ], 'comments workspace behavior');

  assertIncludesAll(styles, [
    '.reviewWorkspace',
    'grid-template-columns: minmax(0, 1fr) minmax(340px, 380px)',
    '.commentsSurface',
    'grid-template-areas:',
    '"thread-info thread-index"',
    'grid-template-columns: repeat(3, minmax(0, 1fr))',
    '@media (max-width: 1099px)',
    'transform: translateX(100%)',
    'transform: translateY(100%)',
  ], 'comments workspace layout');

  assertIncludesAll(feedback, [
    'aria-label="Report a bug or send feedback"',
    'aria-expanded={open}',
    'aria-controls="beta-feedback-panel"',
  ], 'compact feedback control');
  assert.doesNotMatch(feedback, /<span>Feedback<\/span>/u);
});

test('dashboard mini-player gives transport and timeline the primary space', () => {
  const dashboard = read('app/dashboard/page.tsx');
  const dashboardCss = read('app/dashboard/dashboard.module.css');

  assertIncludesAll(dashboard, [
    'className={styles.miniPlayerTransport}',
    'className={styles.miniPlayerTimeline}',
    'const sourceQueueRef = useRef<Song[]>([])',
    'const shuffleEnabledRef = useRef(false)',
    'const [shuffleEnabled, setShuffleEnabled] = useState(false)',
    'const [loopEnabled, setLoopEnabled] = useState(false)',
    'function buildShuffledQueue(queue: Song[], currentSongId: string)',
    'const nextEnabled = !shuffleEnabledRef.current',
    'const playbackQueue = shuffleEnabledRef.current',
    'loop={loopEnabled}',
    'aria-label="Previous song"',
    'aria-label="Next song"',
    'aria-label="Playback position"',
    'aria-label="Close player"',
    "aria-label={shuffleEnabled ? 'Turn shuffle off' : 'Turn shuffle on'}",
    "aria-label={loopEnabled ? 'Turn loop off' : 'Loop current song'}",
    'aria-pressed={shuffleEnabled}',
    'aria-pressed={loopEnabled}',
    '{formatTime(playerCurrentTime)}',
    '{formatTime(playerDuration)}',
    'in queue',
  ], 'prominent dashboard player controls');
  assert.match(
    dashboardCss,
    /\.miniPlayerRow\s*\{[^}]*grid-template-columns:\s*minmax\(220px, 320px\) minmax\(320px, 1fr\) 44px;/u
  );
  assert.match(
    dashboardCss,
    /\.miniPlayerTransport\s*\{[^}]*grid-template-columns:\s*auto 40px minmax\(120px, 1fr\) 40px;/u
  );
  assert.match(
    dashboardCss,
    /\.miniPlayerPlayBtn\s*\{[^}]*width:\s*52px;[^}]*height:\s*52px;/u
  );
  assert.match(
    dashboardCss,
    /grid-template-areas:\s*'identity close'\s*'transport transport';/u
  );
  assert.match(
    dashboardCss,
    /grid-template-areas:\s*'controls controls controls'\s*'current timeline duration';/u
  );
  assert.match(dashboardCss, /\.miniPlayerModeBtnActive[^}]*color:\s*#f0e48c;/u);
});

test('mobile Settings uses one permission-aware section control', () => {
  const settingsLayout = read('app/settings/layout.tsx');
  const settingsCss = read('app/settings/settings.module.css');

  assertIncludesAll(settingsLayout, [
    'const visibleNav = [...NAV_ITEMS, ...(passwordManagementEnabled ? [SECURITY_NAV_ITEM] : [])]',
    '.filter(item => !item.ownerOnly || isOwner)',
    'const activeNav = visibleNav.find(',
    '<nav className={styles.settingsNavList}>',
    'className={styles.settingsSectionPicker}',
    '<label htmlFor="settings-section">Settings section</label>',
    "value={activeNav?.href ?? ''}",
    'onChange={(event) => router.push(event.target.value)}',
    '{visibleNav.map(item => (',
  ], 'mobile Settings section control');
  assert.match(settingsCss, /\.settingsSectionPicker\s*\{[^}]*display:\s*none;/u);
  assert.match(settingsCss, /\.settingsSectionSelect\s*\{[^}]*min-height:\s*44px;/u);
  assert.match(settingsCss, /\.settingsSectionSelect:focus-visible\s*\{[^}]*outline:\s*2px solid/u);
  assert.match(
    settingsCss,
    /@media \(max-width:\s*768px\)[\s\S]*?\.settingsNavList\s*\{[^}]*display:\s*none;[\s\S]*?\.settingsSectionPicker\s*\{[^}]*display:\s*grid;/u,
  );
});

test('primary upload, navigation, and playlist controls use native buttons', () => {
  const upload = read('app/upload/page.tsx');
  const playlistManager = read('app/playlists/[id]/page.tsx');
  const dashboard = read('app/dashboard/page.tsx');
  const publicPlaylist = read('app/listen/playlist/[id]/page.tsx');

  assert.match(upload, /<button[^>]*className=\{`\$\{styles\.drop\}/u);
  assert.match(upload, /<button[^>]*className=\{styles\.dropMini\}/u);
  assert.match(upload, /<button[^>]*className=\{`\$\{styles\.thumb\} \$\{styles\.artSlot\}`\}/u);
  assertIncludesAll(upload, [
    '<span className={styles.dropBig}>Drop your tracks here</span>',
    "aria-label={`${it.artPreview ? 'Replace' : 'Add'} cover for ${it.title || 'Untitled'}`}",
  ], 'keyboard-accessible upload controls');

  assert.match(playlistManager, /<button[^>]*className=\{styles\.coverSlot\}/u);
  assert.match(dashboard, /<button type="button" className=\{styles\.cardGhost\}/u);
  assert.match(dashboard, /<button[^>]*className=\{styles\.miniPlayerLeft\}/u);
  assert.match(publicPlaylist, /<button[^>]*className=\{`\$\{styles\.trackRow\}/u);
  assertIncludesAll(publicPlaylist, [
    "aria-current={i === cur ? 'true' : undefined}",
    'aria-label={`Play ${t.title}, track ${i + 1} of ${tracks.length}`}',
  ], 'keyboard-accessible public playlist tracks');
});

test('active dialogs share focus trapping, Escape dismissal, and labelled semantics', () => {
  const focusHelper = read('lib/useDialogFocus.ts');
  const dashboard = read('app/dashboard/page.tsx');
  const feedback = read('components/BetaFeedback.tsx');
  const versionPage = read('app/songs/[id]/versions/[versionId]/page.tsx');

  assertIncludesAll(focusHelper, [
    'const previouslyFocused = document.activeElement instanceof HTMLElement',
    "if (event.key === 'Escape')",
    "if (event.key !== 'Tab') return",
    "document.addEventListener('keydown', handleKeyDown)",
    'previouslyFocused?.focus()',
  ], 'shared dialog focus lifecycle');

  assertIncludesAll(dashboard, [
    'useDialogFocus(showNewModal, closeNewSongDialog, newSongDialogRef)',
    'useDialogFocus(Boolean(deletingId), closeDeleteSongDialog, deleteSongDialogRef)',
    'Boolean(acceptedInviteWorkspaceName)',
    'useDialogFocus(Boolean(sheetSongId), closeSongSheetDialog, songSheetDialogRef)',
    'aria-labelledby="dashboard-new-song-title"',
    'role="alertdialog"',
    'aria-labelledby="dashboard-invite-accepted-title"',
    "role={sheetSongId ? 'dialog' : undefined}",
  ], 'dashboard dialogs');

  assertIncludesAll(feedback, [
    'useDialogFocus(open, closeFeedback, panelRef)',
    'aria-modal="true"',
    'aria-labelledby="beta-feedback-title"',
    'aria-describedby="beta-feedback-description"',
  ], 'feedback dialog');

  assertIncludesAll(versionPage, [
    'useDialogFocus(showShareModal, closeShareDialog, shareDialogRef)',
    'Boolean(actionModalCommentId || editingActionId)',
    'useDialogFocus(showUploadVersionModal, closeUploadVersionDialog, uploadVersionDialogRef)',
    'useDialogFocus(showVersionModal, closeVersionPickerDialog, versionPickerDialogRef)',
    'aria-labelledby="share-song-dialog-title"',
    'aria-labelledby="song-action-dialog-title"',
    'aria-labelledby="upload-version-dialog-title"',
    'aria-labelledby="version-picker-dialog-title"',
  ], 'song-version dialogs');
});

test('interactive surfaces preserve readable red text and coarse-pointer targets', () => {
  const globals = read('styles/globals.css');
  const marketing = read('public/marketing.html');
  const contrastSurfaces = [
    'app/dashboard/dashboard.module.css',
    'app/songs/[id]/versions/[versionId]/version.module.css',
    'app/listen/[songId]/listen.module.css',
    'app/listen/playlist/[id]/listen-playlist.module.css',
    'app/embed/playlist/[id]/embed.module.css',
    'app/settings/settings.module.css',
    'app/upload/upload.module.css',
    'app/playlists/playlists.module.css',
  ].map(read);
  const touchSurfaces = [
    ...contrastSurfaces,
    read('components/AccountMenu.module.css'),
    read('components/BetaFeedback.module.css'),
  ];

  assert.match(globals, /--color-primary-readable:\s*#ED4D3B;/u);
  assert.match(marketing, /--red-readable:\s*#ED4D3B;/u);
  assert.match(marketing, /--red-muted-readable:\s*#A05048;/u);
  assert.match(marketing, /--dune-readable:\s*#8F7E70;/u);
  assert.match(marketing, /\.feature-number\s*\{[^}]*color:\s*var\(--red-muted-readable\);/u);
  assert.doesNotMatch(marketing, /\.feature-number\s*\{[^}]*opacity:/u);
  assert.match(marketing, /\.footer-brand em\s*\{[^}]*color:\s*var\(--red-readable\);/u);
  assert.match(marketing, /\.footer-link\s*\{[^}]*color:\s*var\(--dune-readable\);/u);
  assert.match(marketing, /\.footer-copy\s*\{[^}]*color:\s*var\(--dune-readable\);/u);

  for (const source of contrastSurfaces) {
    assert.doesNotMatch(
      source,
      /(?:^|[;{]\s*)color:\s*#C0392B\b/mu,
      'normal-size text must not reuse the darker CTA red'
    );
  }

  for (const source of touchSurfaces) {
    assert.match(source, /@media\s*\(pointer:\s*coarse\)/u);
    assert.match(source, /(?:min-)?height:\s*44px/u);
  }
});

test('mobile authenticated navigation keeps every global destination reachable', () => {
  const shell = read('components/AppShell.tsx');
  const switcher = read('components/WorkspaceSwitcher.tsx');
  const accountMenu = read('components/AccountMenu.tsx');

  assert.match(shell, /variant="mobile"/u);
  assert.match(switcher, /<AccountMenu/u);
  assertIncludesAll(accountMenu, [
    "href: '/dashboard'",
    "href: '/playlists'",
    "href: '/settings'",
    "'Sign out'",
    'aria-haspopup="menu"',
  ], 'mobile account menu');
});

test('settings-backed app shells preserve the canonical profile avatar', () => {
  const context = read('lib/settingsContext.tsx');
  const layouts = [
    'app/settings/layout.tsx',
    'app/playlists/layout.tsx',
    'app/upload/layout.tsx',
  ].map(read);

  assertIncludesAll(context, [
    'avatarUrl: string | null;',
    'setAvatarUrl(s.identity.avatarUrl ?? null);',
    'avatarUrl,',
  ], 'settings avatar context');

  for (const layout of layouts) {
    assert.match(layout, /avatarUrl=\{avatarUrl\}/u);
  }
});

test('mobile marketing description occupies a separate row from the hero headline', () => {
  const marketing = read('public/marketing.html');
  const responsiveStart = marketing.indexOf('@media (max-width: 900px) {', marketing.indexOf('RESPONSIVE'));
  const responsiveEnd = marketing.indexOf('@media (prefers-reduced-motion: reduce)', responsiveStart);
  const responsiveCss = marketing.slice(responsiveStart, responsiveEnd);

  assert.match(responsiveCss, /\.cell-d\s*\{[^}]*grid-row:\s*2;/u);
  assert.match(responsiveCss, /\.cell-b\s*\{[^}]*grid-row:\s*3;/u);
  assert.match(responsiveCss, /\.cell-c\s*\{[^}]*grid-row:\s*3;/u);
  assert.match(responsiveCss, /\.bento-cell-text p\s*\{[^}]*font-size:\s*clamp\(15px, 4vw, 18px\);/u);
});

test('mobile marketing description is present on first paint', () => {
  const marketing = read('public/marketing.html');
  const phoneStart = marketing.indexOf('@media (max-width: 600px), (max-width: 900px) and (max-height: 600px) {', marketing.indexOf('RESPONSIVE'));
  const phoneEnd = marketing.indexOf('@media (prefers-reduced-motion: reduce)', phoneStart);
  const reducedMotionStart = phoneEnd;
  const reducedMotionEnd = marketing.indexOf('/*', reducedMotionStart + 1);
  const phoneCss = marketing.slice(phoneStart, phoneEnd);
  const reducedMotionCss = marketing.slice(reducedMotionStart, reducedMotionEnd);

  assert.match(phoneCss, /\.cell-d\s*\{[^}]*opacity:\s*1;/u);
  assert.match(reducedMotionCss, /\.cell-d\s*\{[^}]*opacity:\s*1;/u);
});

test('mobile marketing leads with a generous centre-cropped image and attached copy', () => {
  const marketing = read('public/marketing.html');
  const phoneStart = marketing.indexOf('@media (max-width: 600px), (max-width: 900px) and (max-height: 600px) {', marketing.indexOf('RESPONSIVE'));
  const phoneEnd = marketing.indexOf('@media (prefers-reduced-motion: reduce)', phoneStart);
  const phoneCss = marketing.slice(phoneStart, phoneEnd);

  assert.match(phoneCss, /\.hero-bento\s*\{[^}]*grid-template-rows:\s*max-content 1fr 1fr;/u);
  assert.match(phoneCss, /\.cell-a\s*\{[^}]*display:\s*none;/u);
  assert.match(phoneCss, /\.cell-d\s*\{[^}]*grid-column:\s*1 \/ 3;[^}]*grid-row:\s*1;[^}]*opacity:\s*1;/u);
  assert.match(phoneCss, /\.cell-b\s*\{[^}]*grid-row:\s*2;/u);
  assert.match(phoneCss, /\.cell-e\s*\{[^}]*grid-row:\s*3;/u);
  assert.match(phoneCss, /\.bento-cell-img\s*\{[^}]*background-position:\s*center;/u);
  assert.match(phoneCss, /\.bento-cell-text\s*\{[^}]*justify-content:\s*flex-end;/u);
  assert.match(marketing, /function crossfadeCell\(cellId\)\s*\{[^}]*getComputedStyle\(cell\)\.display === 'none'/u);
});

test('mobile marketing leads with the approved Song Room bento wordmark', () => {
  const marketing = read('public/marketing.html');
  const phoneStart = marketing.indexOf('@media (max-width: 600px), (max-width: 900px) and (max-height: 600px) {', marketing.indexOf('RESPONSIVE'));
  const phoneEnd = marketing.indexOf('@media (prefers-reduced-motion: reduce)', phoneStart);
  const reducedMotionEnd = marketing.indexOf('/*', phoneEnd + 1);
  const phoneCss = marketing.slice(phoneStart, phoneEnd);
  const reducedMotionCss = marketing.slice(phoneEnd, reducedMotionEnd);
  const leadCellStart = marketing.indexOf('<div class="bento-cell cell-d"');
  const leadCellEnd = marketing.indexOf('<div class="bento-cell cell-e"', leadCellStart);
  const leadCell = marketing.slice(leadCellStart, leadCellEnd);

  assertIncludesAll(phoneCss, [
    '.nav-actions { margin-left: auto; }',
    '.hero-headline-wrap,',
    '.hero-tagline { display: none; }',
    '.cell-b,',
    '.cell-f { opacity: 1; }',
    '.bento-copy-desktop { display: none; }',
    '.bento-copy-mobile { display: block; }',
    'justify-content: flex-start;',
    'padding-top: calc(clamp(210px, 28svh, 260px) + 12px);',
    'padding-bottom: 12px;',
    '.bento-cell-kicker {',
    'margin-top: 12px;',
    'font-size: clamp(15px, 4vw, 18px);',
    'line-height: 1.2;',
    '.mobile-hero-wordmark {',
    'display: block;',
    'top: 44px;',
    'width: clamp(158px, 44vw, 190px);',
    'mobile-wordmark-draw 3.8s',
    '@media (max-width: 340px)',
    'width: 145px;',
  ], 'mobile Song Room hierarchy');
  assertIncludesAll(leadCell, [
    'class="mobile-hero-wordmark"',
    '<title id="mobile-wordmark-title">Song Room</title>',
    'stroke-dasharray="564"',
    'stroke-dasharray="925"',
    'class="bento-cell-text"',
    'class="bento-copy-mobile">A collaboration space for artists, bands and producers.',
  ], 'mobile Song Room wordmark');
  assert.doesNotMatch(leadCell, /Create Together/iu);
  assert.match(reducedMotionCss, /\.mobile-hero-wordmark path\s*\{[^}]*opacity:\s*1;[^}]*stroke-dashoffset:\s*0;/u);
});

test('mobile homepage keeps its primary CTA visible in the thumb zone', () => {
  const marketing = read('public/marketing.html');
  const responsiveStart = marketing.indexOf('@media (max-width: 900px) {', marketing.indexOf('RESPONSIVE'));
  const phoneStart = marketing.indexOf('@media (max-width: 600px), (max-width: 900px) and (max-height: 600px) {', marketing.indexOf('RESPONSIVE'));
  const responsiveCss = marketing.slice(responsiveStart, phoneStart);
  const phoneEnd = marketing.indexOf('@media (prefers-reduced-motion: reduce)', phoneStart);
  const phoneCss = marketing.slice(phoneStart, phoneEnd);
  const heroCtaStart = marketing.indexOf('<div class="hero-cta-row" id="hero-cta">');
  const heroCtaEnd = marketing.indexOf('</div>', heroCtaStart);
  const heroCta = marketing.slice(heroCtaStart, heroCtaEnd);

  assert.match(phoneCss, /\.nav-cta\s*\{[^}]*display:\s*none;/u);
  assert.match(phoneCss, /\.hero\s*\{[^}]*height:\s*auto;[^}]*min-height:\s*max\(100svh, 680px\);/u);
  assert.match(phoneCss, /padding-bottom:\s*max\(28px, calc\(18px \+ env\(safe-area-inset-bottom\)\)\);/u);
  assert.match(phoneCss, /\.hero-content\s*\{[^}]*padding-left:\s*max\(20px, env\(safe-area-inset-left\)\);/u);
  assert.match(phoneCss, /\.hero-cta-row\s*\{[^}]*width:\s*100%;[^}]*justify-content:\s*center;/u);
  assert.match(phoneCss, /\.btn-primary\s*\{[^}]*min-height:\s*48px;[^}]*justify-content:\s*center;/u);
  assert.match(phoneCss, /\.btn-ghost\s*\{[^}]*min-height:\s*44px;[^}]*justify-content:\s*center;/u);
  assert.match(phoneCss, /\.desktop-hero-secondary\s*\{[^}]*display:\s*none;/u);
  assert.match(phoneCss, /\.mobile-login-cta\s*\{[^}]*display:\s*flex;/u);
  assert.match(responsiveCss, /\.feature-row\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\);/u);
  assert.match(responsiveCss, /\.feature-row > \*\s*\{[^}]*min-width:\s*0;/u);
  assertIncludesAll(heroCta, [
    'class="btn-primary" href="/signup/free"',
    'class="btn-ghost desktop-hero-secondary" href="#features"',
    'class="btn-ghost mobile-login-cta" href="/login"',
    'aria-label="Log in to your existing Song Room account"',
  ], 'mobile signup and login actions');
});

test('tall tablet marketing keeps a composed layout and readable display type', () => {
  const marketing = read('public/marketing.html');
  const tabletStart = marketing.indexOf('/* Give tall tablet viewports their own composition');
  const tabletEnd = marketing.indexOf('/* Keep the condensed display voice clear on phone screens. */', tabletStart);
  const tabletCss = marketing.slice(tabletStart, tabletEnd);
  const reducedMotionStart = marketing.indexOf('@media (prefers-reduced-motion: reduce)');
  const reducedMotionEnd = marketing.indexOf('/*', reducedMotionStart + 1);
  const reducedMotionCss = marketing.slice(reducedMotionStart, reducedMotionEnd);

  assert.ok(tabletStart > marketing.indexOf('.phone-row::-webkit-scrollbar'), 'tablet overrides must follow the later 900px rules');
  assertIncludesAll(tabletCss, [
    '@media (min-width: 601px) and (max-width: 900px) and (min-height: 601px)',
    '.nav-links {',
    'display: flex;',
    'min-height: 44px;',
    'grid-template-columns: minmax(0, 1.4fr) minmax(260px, 1fr);',
    '.cell-a {',
    'grid-row: 1 / 3;',
    '.cell-c,',
    'display: none;',
    '.problem,',
    'grid-template-columns: minmax(0, 0.86fr) minmax(0, 1.14fr);',
    '.product-header,',
    '.feature-row {',
    '.shot-grid {',
    'font-family: var(--tbold);',
    'line-height: 0.84;',
    'font-size: clamp(4rem, 8.8vw, 5.25rem);',
    'font-size: clamp(3.25rem, 6.8vw, 4rem);',
  ], 'tablet homepage treatment');
  assert.doesNotMatch(tabletCss, /font-family:\s*var\(--tblack\)/u);
  assert.match(reducedMotionCss, /\.hero-headline-wrap path\s*\{[^}]*stroke-dashoffset:\s*0 !important;[^}]*stroke-opacity:\s*1 !important;/u);
});

test('desktop marketing display headings keep the readable shared type scale', () => {
  const marketing = read('public/marketing.html');
  const desktopCss = marketing;
  const leadHeadings = ['.problem-heading', '.pricing-heading', '.final-heading'];
  const supportingHeadings = ['.product-heading', '.feature-heading', '.proof-quote', '.showcase-heading'];

  for (const selector of [...leadHeadings, ...supportingHeadings]) {
    const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rule = desktopCss.match(new RegExp(`${escapedSelector}\\s*\\{[^}]*\\}`, 'u'))?.[0] ?? '';
    assertIncludesAll(rule, [
      'font-family: var(--tbold);',
      'line-height: 0.84;',
      'letter-spacing: 0.01em;',
      'font-kerning: normal;',
    ], `${selector} desktop typography`);
    assert.doesNotMatch(rule, /font-family:\s*var\(--tblack\)/u);
  }

  for (const selector of leadHeadings) {
    const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rule = desktopCss.match(new RegExp(`${escapedSelector}\\s*\\{[^}]*\\}`, 'u'))?.[0] ?? '';
    assert.match(rule, /font-size:\s*clamp\(4rem, 8vw, 7\.5rem\);/u);
  }

  for (const selector of supportingHeadings) {
    const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rule = desktopCss.match(new RegExp(`${escapedSelector}\\s*\\{[^}]*\\}`, 'u'))?.[0] ?? '';
    assert.match(rule, /font-size:\s*clamp\(3\.25rem, 5\.5vw, 5rem\);/u);
  }
});

test('mobile marketing display headings use a clearer phone type scale', () => {
  const marketing = read('public/marketing.html');
  const mobileTypeStart = marketing.indexOf('/* Keep the condensed display voice clear on phone screens. */');
  const mobileTypeEnd = marketing.indexOf('</style>', mobileTypeStart);
  const mobileTypeCss = marketing.slice(mobileTypeStart, mobileTypeEnd);

  assert.ok(
    mobileTypeStart > marketing.indexOf('.showcase-heading {'),
    'the phone type override must follow the later showcase heading rule',
  );
  assertIncludesAll(mobileTypeCss, [
    '@media (max-width: 600px)',
    '.problem-heading',
    '.product-heading',
    '.feature-heading',
    '.showcase-heading',
    '.pricing-heading',
    '.final-heading',
    'font-family: var(--tbold)',
    'line-height: 0.84',
    'letter-spacing: 0.01em',
    'font-size: clamp(4.5rem, 22vw, 6rem)',
    'font-size: clamp(3.75rem, 18vw, 5rem)',
  ], 'mobile display typography');
  assert.doesNotMatch(mobileTypeCss, /font-family:\s*var\(--tblack\)/u);
});

test('marketing pricing follows the upgrade path and defaults to annual billing', () => {
  const marketing = read('public/marketing.html');
  const pricingStart = marketing.indexOf('<!-- ══ PRICING ══ -->');
  const pricingEnd = marketing.indexOf('<!-- ══ FINAL CTA ══ -->', pricingStart);
  const pricing = marketing.slice(pricingStart, pricingEnd);

  assertOrdered(pricing, [
    '<!-- Free -->',
    '<!-- Pro -->',
    '<!-- Studio -->',
  ], 'pricing tier sequence');
  assertIncludesAll(pricing, [
    'class="billing-opt" data-cycle="monthly" aria-pressed="false"',
    'class="billing-opt is-active" data-cycle="annual" aria-pressed="true"',
    'data-monthly="£9" data-annual="£7.17">£7.17</span>',
    'data-monthly="billed monthly" data-annual="£86 billed yearly · save £22">£86 billed yearly · save £22</span>',
    'data-monthly="£19" data-annual="£15.83">£15.83</span>',
    'data-monthly="billed monthly" data-annual="£190 billed yearly · save £38">£190 billed yearly · save £38</span>',
    'href="/signup/free">Start for free</a>',
    'data-signup-plan="pro" href="/signup/pro?billing=year">Choose Pro</a>',
    'data-signup-plan="studio" href="/signup/studio?billing=year">Choose Studio</a>',
  ], 'annual pricing defaults');
  assert.match(marketing, /opts\.forEach\([^;]+;\s*setCycle\('annual'\);/u);
  assert.match(marketing, /link\.setAttribute\('href', `\/signup\/\$\{plan\}\?billing=\$\{billing\}`\)/u);
  assert.doesNotMatch(marketing, /\.tier\.featured\s*\{[^}]*order:\s*-1;/u);
});

test('tier-aware signup preserves a strict plan choice through Google auth and checkout', () => {
  const signupPage = read('app/signup/[plan]/page.tsx');
  const signupIntent = read('lib/signupIntent.ts');
  const authDestination = read('lib/authDestination.ts');
  const login = read('app/login/page.tsx');
  const middleware = read('middleware.ts');
  const upgrade = read('app/upgrade/page.tsx');
  const checkout = read('app/api/billing/checkout/route.ts');
  const planSettings = read('app/settings/plan/page.tsx');
  const upgradeCss = read('app/upgrade/upgrade.module.css');

  assertIncludesAll(signupPage, [
    'getSignupIntent(plan, billing)',
    'if (!intent) notFound()',
    "new URLSearchParams({ signupPlan: intent.plan })",
    "redirect(`/login?${loginParams.toString()}`)",
  ], 'public signup route');
  assertIncludesAll(signupIntent, [
    "value === 'free' || value === 'pro' || value === 'studio'",
    "return value === 'month' ? 'month' : 'year'",
    "source: 'pricing'",
    "export { normalizePostLoginUpgradePath } from '@/lib/authDestination'",
  ], 'signup intent allowlists');
  assertIncludesAll(authDestination, [
    "new Set(['plan', 'billing', 'source', 'billingStatus'])",
    "source === 'checkout' && billingStatus !== 'cancelled'",
  ], 'post-login destination allowlist');
  assertIncludesAll(login, [
    'getSignupIntent(signupPlanParam, signupBillingParam)',
    'buildSignupDestination(signupIntent)',
    'resolveAuthDestination(normalized)',
    'inviteRedirect',
    '?? requestedRedirect',
    "callbackUrl.searchParams.set('next', redirectTo)",
  ], 'post-login plan and invite routing');
  assertIncludesAll(middleware, [
    "pathname.startsWith('/signup/')",
    '`${pathname}${request.nextUrl.search}`',
    'normalizeAuthDestination',
  ], 'signup access and upgrade query preservation');
  assertIncludesAll(upgrade, [
    "fetch('/api/auth/bootstrap'",
    "payload?.identity?.membershipRole === 'owner'",
    "normalizeAccountPlan(payload?.workspace?.plan)",
    "normalizeBillingInterval(searchParams.get('billing'))",
    "searchParams.get('plan')",
    "router.replace(`/upgrade?${params.toString()}`, { scroll: false })",
    'Only the workspace owner can change the plan.',
    'Checkout was cancelled. Your plan has not changed, and your selection is still here.',
    'const isSelectedPlan = selectedPlan === plan.id && hasSelectedPlanJourney',
    "const returnToSettings = searchParams.get('returnTo') === 'settings'",
    "if (returnToSettings) router.push('/settings/plan')",
    "returnTo: returnToSettings ? 'settings' : undefined",
    'const showCurrentPlanTreatment = !hasSelectedPlanJourney',
    'const showPopularRecommendation = Boolean(plan.popular)',
    "const ctaVariant = hasSelectedPlanJourney && !isSelectedPlan",
    'showCurrentPlanTreatment ? styles.currentPlan',
    'isSelectedPlan ? styles.selected',
    'Your current plan',
    '{showPopularRecommendation && (',
    'styles[ctaVariant]',
  ], 'plan confirmation and owner boundary');
  assertIncludesAll(planSettings, [
    "router.push('/upgrade?returnTo=settings')",
  ], 'Plan & Billing upgrade origin');
  assert.match(upgradeCss, /\.ghost\s*\{[^}]*color:\s*rgba\(244, 237, 228, 0\.62\);/u);
  assertIncludesAll(checkout, [
    "resolved.identity.membershipRole !== 'owner'",
    'body.plan === \'studio\' ? \'studio\' : \'pro\'',
    "body.interval === 'year' ? 'year' : 'month'",
    "code === 'resource_missing' || message.includes('no such customer')",
    'stripe.customers.retrieve(stripeCustomerId)',
    "'deleted' in customer && customer.deleted",
    'if (!isMissingStripeCustomerError(customerError))',
    'stripeCustomerId = null',
    ".update({ stripe_customer_id: stripeCustomerId })",
    "const returnTo   = body.returnTo === 'settings' ? 'settings' : null",
    "if (returnTo === 'settings') cancelParams.set('returnTo', 'settings')",
    'cancel_url:  `${origin}/upgrade?${cancelParams.toString()}`',
    'billing_interval: interval',
  ], 'Stripe checkout selection and stale-customer recovery');
});

test('public playlist playback advances through its ordered tracks', () => {
  // The audio engine (auto-advance, media-session next, queue progression) lives
  // in the shared hook consumed by both public players.
  const engine = read('lib/usePlaylistPlayer.ts');

  assertIncludesAll(engine, [
    "ws.on('finish', () => { goNextRef.current(); })",
    "navigator.mediaSession.setActionHandler('nexttrack', () => goNextRef.current())",
    'const i = curRef.current + 1',
    'if (i < tracksRef.current.length) loadTrack(i)',
  ], 'public playlist sequence');

  // Both public surfaces must drive that shared engine rather than forking it.
  assert.ok(
    read('app/listen/playlist/[id]/page.tsx').includes('usePlaylistPlayer(id)'),
    'immersive listen player must use the shared usePlaylistPlayer engine',
  );
  assert.ok(
    read('app/embed/playlist/[id]/EmbedPlayer.tsx').includes('usePlaylistPlayer(id)'),
    'embed player must use the shared usePlaylistPlayer engine',
  );
});

test('desktop card view exposes the same song-stage update path', () => {
  const dashboard = read('app/dashboard/page.tsx');

  assertIncludesAll(dashboard, [
    'id={`song-status-grid-${song.id}`}',
    'value={song.status}',
    'void updateSongStatus(song.id, e.target.value as SongStatus)',
    '{SONG_STATUS_VALUES.map(status => (',
    'aria-label="Change stage"',
  ], 'desktop card stage control');
});

test('mobile dashboard condenses song filters into the primary toolbar', () => {
  const dashboard = read('app/dashboard/page.tsx');
  const dashboardCss = read('app/dashboard/dashboard.module.css');

  assertIncludesAll(dashboard, [
    'id="song-filter-mobile"',
    'className={`${styles.sortSelect} ${styles.mobileSongFilterSelect}`}',
    'onChange={e => setSongFilter(e.target.value as typeof songFilter)}',
    '{option.label} · {option.count}',
    'className={`${styles.filterRow} ${styles.songFilterRow}`}',
    'aria-label="New song"',
  ], 'mobile song filter control');
  assert.match(dashboardCss, /\.mobileSongFilter\s*\{\s*display:\s*none;/u);
  assert.match(dashboardCss, /\.mobileSongFilter::after\s*\{[^}]*pointer-events:\s*none;/u);
  assert.match(
    dashboardCss,
    /@media \(max-width:\s*768px\)[\s\S]*?\.songsPanel \.headerRight\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1fr\) auto;/u,
  );
  assert.match(
    dashboardCss,
    /@media \(max-width:\s*768px\)[\s\S]*?\.mobileSongFilter\s*\{\s*display:\s*block;/u,
  );
  assert.match(
    dashboardCss,
    /@media \(max-width:\s*768px\)[\s\S]*?\.songFilterRow\s*\{\s*display:\s*none;/u,
  );
});

test('mobile song rows consolidate management into one accessible edit sheet', () => {
  const dashboard = read('app/dashboard/page.tsx');
  const dashboardCss = read('app/dashboard/dashboard.module.css');

  assertIncludesAll(dashboard, [
    'const renderSongManagementActions = (',
    'className={styles.mobileEditButton}',
    'aria-label={`Edit ${song.title}`}',
    'aria-haspopup="dialog"',
    'aria-controls="dashboard-song-sheet"',
    'window.innerWidth <= 768',
    'id="dashboard-song-sheet"',
    'className={styles.bsArtworkCta}',
    'event.stopPropagation();',
    'id="sheet-song-title"',
    'void saveSheetTitle(sheetSong)',
    "sheetSong.imageUploading ? 'Uploading…' : 'Change cover image'",
    'className={styles.bsDangerZone}',
    'className={styles.bsDangerAction}',
    'setDeletingId(sheetSong.id)',
    'Delete song',
    'renderSongManagementActions(song, isInfoOpen, true, `song-info-${song.id}`)',
    'renderSongManagementActions(song, isOverlayOpen, false, `song-overlay-${song.id}`)',
  ], 'mobile song edit sheet');
  assert.match(
    dashboardCss,
    /@media \(max-width:\s*768px\)[\s\S]*?\.desktopSongAction[^}]*\{[^}]*display:\s*none !important;/u,
  );
  assert.match(
    dashboardCss,
    /@media \(max-width:\s*768px\)[\s\S]*?\.mobileEditButton\s*\{[^}]*display:\s*inline-flex !important;[^}]*width:\s*44px;[^}]*height:\s*44px;/u,
  );
  assert.match(
    dashboardCss,
    /\.bottomSheet\s*\{[^}]*max-height:\s*100svh;[^}]*overflow-y:\s*auto;/u,
  );
  assert.match(
    dashboardCss,
    /\.bsOverlay:not\(\.bsOverlayVisible\) \.bottomSheetWithPlayer\s*\{[^}]*border-top:\s*0;/u,
  );
  assertOrdered(dashboard, [
    'className={styles.bsArtBlock}',
    'className={styles.bsArtworkCta}',
    'className={styles.bsHeader}',
    'className={styles.bsEditor}',
    'className={styles.bsDangerZone}',
  ], 'mobile song edit sheet hierarchy');
  assert.doesNotMatch(dashboard, /className=\{styles\.bsCta\}/u);
  assertIncludesAll(dashboardCss, [
    '.bsEditorInput',
    'min-height: 44px;',
    '.bsSecondaryAction',
    '.bsArtworkCta',
    'bottom: 16px;',
    'background: rgba(192,57,43,0.9);',
    '.bsDangerZone',
    '.bsDangerAction',
  ], 'mobile song edit sheet controls');
  assert.match(dashboardCss, /\.bsOverlay\s*\{[^}]*z-index:\s*1100;/u);
});

test('visualizer preference is editable, persisted, and respected by the song player', () => {
  const settings = read('app/settings/appearance/page.tsx');
  const route = read('app/api/profile/visualizer/route.ts');
  const player = read('app/songs/[id]/versions/[versionId]/page.tsx');

  assertIncludesAll(settings, [
    '<h3>Audio visualizer</h3>',
    "fetch('/api/profile/visualizer'",
    'body: JSON.stringify({ visualizer_enabled: val })',
    'onClick={() => void setVisualizer(false)}',
  ], 'visualizer setting');
  assertIncludesAll(route, [
    ".select('visualizer_enabled')",
    'visualizer_enabled: body.visualizer_enabled',
    "return NextResponse.json({ visualizer_enabled: body.visualizer_enabled })",
  ], 'visualizer persistence');
  assertIncludesAll(player, [
    "fetch('/api/profile/visualizer'",
    'setVisualizerEnabled(data?.visualizer_enabled !== false)',
    '{visualizerEnabled && (',
  ], 'song player visualizer preference');
});

test('email login and signup stay default-off behind the server readiness boundary', () => {
  const login = read('app/login/page.tsx');
  const featureFlag = read('lib/authFeatureFlags.ts');
  const config = read('app/api/auth/email/config/route.ts');
  const loginRoute = read('app/api/auth/email/login/route.ts');
  const loginRateLimit = read('lib/emailLoginRateLimit.ts');
  const loginRateLimitCore = read('lib/emailLoginRateLimitCore.ts');
  const loginRateLimitMigration = read('supabase/migrations/20261023174605_email_login_rate_limits.sql');
  const signupRoute = read('app/api/auth/email/signup/route.ts');
  const resendRoute = read('app/api/auth/email/resend/route.ts');
  const authFlows = read('lib/emailAuthFlows.ts');
  const checkEmail = read('app/auth/check-email/page.tsx');
  const checkEmailLayout = read('app/auth/check-email/layout.tsx');
  const turnstile = read('components/TurnstileWidget.tsx');
  const nextConfig = read('next.config.js');

  assertIncludesAll(login, [
    'Use Google to log in or create your Song Room account.',
    "provider: 'google'",
    "? 'Connecting...'",
    ": 'Continue with Google'",
    'During beta, Google is the only account option.',
    "fetch('/api/auth/email/config'",
    'emailAuthEnabled && (',
    "fetch(endpoint, {",
    "window.location.assign('/auth/check-email')",
    'captchaToken',
    '<TurnstileWidget',
  ], 'flagged account-entry controls');
  assertIncludesAll(featureFlag, [
    "process.env.EMAIL_PASSWORD_AUTH_ENABLED?.trim().toLowerCase() === 'true'",
    'process.env.AUTH_INTENT_SECRET?.trim().length',
    'getTurnstileSiteKey().length > 0',
    "process.env.EMAIL_LOGIN_RATE_LIMIT_ENABLED?.trim().toLowerCase() === 'true'",
    'EMAIL_LOGIN_RATE_LIMIT_SECRET',
    "Buffer.byteLength(secret, 'utf8') >= 32",
    'isEmailLoginRateLimitReady()',
  ], 'email auth readiness');
  assert.match(config, /enabled: isEmailPasswordAuthReady\(\)/u);
  assertIncludesAll(loginRoute, [
    'isSameOriginAuthRequest(request)',
    'parseEmailLoginInput',
    'supabase.auth.signInWithPassword',
    "Email or password wasn't recognised.",
    'AUTH_INTENT_COOKIE',
    "continueTo: '/auth/continue'",
    'options: { captchaToken: parsed.value.captchaToken }',
    'await consumeEmailLoginAttempt(request)',
    "response.headers.set('Retry-After'",
    '429',
    '503',
  ], 'password login route');
  assertOrdered(loginRoute, [
    'parseEmailLoginInput',
    'await consumeEmailLoginAttempt(request)',
    'const intentToken = createAuthIntent',
    'supabase.auth.signInWithPassword',
  ], 'password login limiter order');
  assertIncludesAll(loginRateLimit, [
    'isEmailLoginRateLimitEnabled()',
    'readVercelVisitorIp(request.headers)',
    'EMAIL_LOGIN_RATE_LIMIT_SECRET',
    "supabaseServer.rpc('consume_email_login_attempt'",
    "reason: 'rpc_failed'",
    "reason: 'invalid_result'",
  ], 'server-only password login limiter');
  assertIncludesAll(loginRateLimitCore, [
    "headers.get('x-vercel-forwarded-for')",
    "createHmac('sha256'",
    'EMAIL_LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 15',
    'EMAIL_LOGIN_RATE_LIMIT_WINDOW_SECONDS = 300',
  ], 'password login limiter privacy boundary');
  assertIncludesAll(loginRateLimitMigration, [
    'alter table public.email_login_rate_limits enable row level security',
    'from public, anon, authenticated, service_role',
    'to service_role',
    'security invoker',
    "set search_path = ''",
    'for update skip locked',
    'limit 100',
    'on conflict (client_hash) do update',
    'v_attempt_count <= 15',
  ], 'password login limiter database boundary');
  assert.doesNotMatch(loginRateLimitMigration, /security definer/iu);
  assertIncludesAll(signupRoute, [
    'parseEmailSignupInput',
    'REFERRAL_COOKIE_NAME',
    "purpose: 'signup'",
    'createEmailAuthFlow({',
    'supabase.auth.signUp',
    'emailRedirectTo: buildAuthConfirmationRedirect(request, flowId)',
    'if (data.session)',
    'captchaToken: parsed.value.captchaToken',
  ], 'password signup route');
  assertIncludesAll(resendRoute, [
    'authIntentEmailMatches',
    'parseEmailResendInput',
    'supabase.auth.resend',
    "type: 'signup'",
    'emailRedirectTo: buildAuthConfirmationRedirect(request, flowId)',
    'captchaToken: parsed.value.captchaToken',
  ], 'verification resend route');
  assertIncludesAll(checkEmail, [
    'RESEND_COOLDOWN_SECONDS = 60',
    "fetch('/api/auth/email/resend'",
    'If this address can be verified, a fresh email is on its way.',
    'Already have an account? Log in instead',
    'getSignupReturnPath(storedPath)',
    'getExistingAccountReturnPath(storedPath)',
    'action="email_resend"',
    'body: JSON.stringify({ email, captchaToken })',
  ], 'check-email state');
  assertIncludesAll(authFlows, [
    "from('email_auth_flows')",
    'hashAuthIntentEmail(input.email)',
    ".select('id, email_hash, purpose, sealed_intent')",
    ".gt('expires_at', new Date().toISOString())",
    ".delete()",
    ".select('id')",
    'if (error || !data?.id)',
  ], 'server-only confirmation flow store');
  assertIncludesAll(checkEmailLayout, [
    'isEmailPasswordAuthReady()',
    "redirect('/login?auth=email_unavailable')",
  ], 'check-email feature boundary');
  assertIncludesAll(turnstile, [
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
    "action: 'email_login' | 'email_signup' | 'email_resend' | 'password_recovery'",
    "'expired-callback': reset",
    "'timeout-callback': reset",
    'window.turnstile.remove(widgetIdRef.current)',
  ], 'Turnstile lifecycle');
  assertIncludesAll(nextConfig, [
    "const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com'",
    'process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()',
    "['frame-src', ...(turnstileSources.length > 0 ? turnstileSources : [\"'none'\"])]",
  ], 'Turnstile CSP boundary');
  assert.doesNotMatch(loginRoute + signupRoute + resendRoute, /error\.message/u);
});

test('password recovery stays server-gated and requires a verified email-bound session', () => {
  const request = read('app/api/auth/email/recover/route.ts');
  const reset = read('app/api/auth/email/reset/route.ts');
  const confirm = read('app/auth/confirm/route.ts');
  const continuation = read('app/auth/continue/route.ts');
  const page = read('app/auth/reset-password/page.tsx');
  const forgot = read('app/forgot-password/page.tsx');
  const redirectBuilder = read('lib/emailPasswordAuthServer.ts');

  assertIncludesAll(request, [
    'isEmailPasswordAuthReady()',
    'isSameOriginAuthRequest(request)',
    'parseEmailResendInput',
    "purpose: 'recovery'",
    'createEmailAuthFlow({',
    'supabase.auth.resetPasswordForEmail',
    'redirectTo: buildAuthConfirmationRedirect(request, flowId)',
    'captchaToken: parsed.value.captchaToken',
  ], 'recovery request boundary');
  assertIncludesAll(confirm, [
    'readEmailAuthFlow(flowId)',
    'intent.emailHash !== flow.emailHash',
    'authIntentEmailMatches(intent, data.user.email)',
    'await consumeEmailAuthFlow(flow.id)',
    "purpose: 'recovery_verified'",
    ': flow.sealedIntent',
  ], 'recovery confirmation exchange');
  assertIncludesAll(continuation, [
    'const cookieIntent = request.cookies.get(AUTH_INTENT_COOKIE)?.value ?? null',
    "intent?.purpose === 'recovery'",
    "intent?.purpose !== 'recovery_verified'",
  ], 'recovery-only continuation');
  assertIncludesAll(redirectBuilder, [
    "redirect.searchParams.set('flow', flowId)",
  ], 'log-safe confirmation redirect');
  assert.doesNotMatch(
    request + confirm + continuation + redirectBuilder,
    /searchParams\.set\(['"]intent['"]/u,
  );
  assertIncludesAll(page, [
    'isEmailPasswordAuthReady()',
    "intent?.purpose === 'recovery_verified'",
    'getCurrentAuthenticatedUser()',
    'authIntentEmailMatches(intent, user.email)',
  ], 'reset-page session check');
  assertIncludesAll(reset, [
    'isSameOriginAuthRequest(request)',
    'parsePasswordResetInput',
    "intent?.purpose !== 'recovery_verified'",
    'supabase.auth.getUser()',
    'authIntentEmailMatches(intent, data.user.email)',
    'supabase.auth.updateUser',
    "supabase.auth.signOut({ scope: 'others' })",
    "response.cookies.set(AUTH_INTENT_COOKIE, '',",
  ], 'password update boundary');
  assertIncludesAll(forgot, [
    "action=\"password_recovery\"",
    "fetch('/api/auth/email/recover'",
    'RESEND_COOLDOWN_SECONDS = 60',
  ], 'recovery request screen');
  assert.doesNotMatch(request + reset, /error\.message/u);
});

test('signed-in password management stays separately gated and requires Supabase reauthentication', () => {
  const flag = read('lib/authFeatureFlags.ts');
  const config = read('app/api/auth/email/config/route.ts');
  const layout = read('app/settings/layout.tsx');
  const page = read('app/settings/security/page.tsx');
  const request = read('app/api/auth/email/manage/request/route.ts');
  const update = read('app/api/auth/email/manage/update/route.ts');

  assertIncludesAll(flag, [
    'isEmailPasswordAuthReady()',
    "process.env.SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED?.trim().toLowerCase() === 'true'",
  ], 'separate management gate');
  assertIncludesAll(config, ['passwordManagementEnabled: isSignedInPasswordManagementReady()'], 'public nav gate');
  assertIncludesAll(layout, ['config?.passwordManagementEnabled === true', "href: '/settings/security'"], 'settings navigation');
  assertIncludesAll(page, ['isSignedInPasswordManagementReady()', 'notFound()'], 'server page gate');
  assertIncludesAll(request, [
    'isSignedInPasswordManagementReady()',
    'isSameOriginAuthRequest(request)',
    'supabase.auth.getUser()',
    'supabase.auth.reauthenticate()',
  ], 'reauthentication request');
  assertIncludesAll(update, [
    'isSignedInPasswordManagementReady()',
    'isSameOriginAuthRequest(request)',
    'parseManagedPasswordInput',
    'supabase.auth.getUser()',
    'nonce: parsed.value.nonce',
    "updateError.code === 'reauthentication_needed'",
    "supabase.auth.signOut({ scope: 'others' })",
    "response.headers.set('X-Other-Sessions-Signed-Out'",
  ], 'signed-in password update');
  assert.doesNotMatch(request + update, /error\.message/u);
});

test('public song reads expose only public songs with finalized audio', () => {
  const route = read('app/api/public/song/[songId]/route.ts');

  assertIncludesAll(route, [
    "if (!song.is_public)",
    "return NextResponse.json({ error: 'Not found' }, { status: 404 })",
    ".not('upload_finalized_at', 'is', null)",
    ".order('version_number', { ascending: false })",
    ".limit(1)",
  ], 'public song boundary');
});

test('public playlist reads stay public, workspace-scoped, finalized, and batched', () => {
  const route = read('app/api/public/playlist/[id]/route.ts');

  assertIncludesAll(route, [
    "if (!playlist || !playlist.is_public)",
    "return respond({ error: 'Not found' }, 404)",
    ".eq('account_id', playlist.account_id)",
    ".in('song_id', songIdBatch)",
    ".not('upload_finalized_at', 'is', null)",
    "const scopedSongIds = songIds.filter((songId) => songMeta.has(songId))",
  ], 'public playlist boundary');
  assert.doesNotMatch(
    route,
    /for\s*\(\s*const\s+songId\s+of\s+songIds\s*\)/u,
    'public playlist versions must not regress to one database request per song'
  );
});

test('public comments require both public sharing and comment permission', () => {
  const route = read('app/api/public/song/[songId]/comments/route.ts');

  assertIncludesAll(route, [
    ".select('id, is_public, public_comments_enabled')",
    "Boolean(song && song.is_public && song.public_comments_enabled)",
    "if (!(await songAllowsComments(songId)))",
    "{ comments: [], enabled: false }",
    "{ error: 'Comments are not available for this track.' }",
  ], 'public comment boundary');
});

test('song deletion is owner-only and reports storage cleanup failures', () => {
  const route = read('app/api/songs/[songId]/route.ts');

  assertIncludesAll(route, [
    "song.account_id !== resolved.identity.workspaceId",
    "resolved.identity.membershipRole !== 'owner'",
    "supabaseServer.rpc('delete_song_and_release_storage'",
    "p_account_id: resolved.identity.workspaceId",
    "removeStorageObjects('song-files', audioPaths)",
    "removeStorageObjects('song-images', coverPath ? [coverPath] : [])",
    "storageCleanupPending: audioCleanupPending || imageCleanupPending",
  ], 'song deletion contract');
});

test('upload allocation and finalization serialize writes and enforce quota', () => {
  const migration = compactSql('supabase/migrations/20260811130000_version_upload_integrity.sql');

  assertIncludesAll(migration, [
    'WHERE id = p_song_id AND account_id = p_account_id FOR UPDATE',
    'upload_finalized_at ) VALUES',
    'p_created_by, NULL',
    'WHERE sv.id = p_version_id AND s.account_id = p_account_id FOR UPDATE OF sv',
    'WHERE id = p_account_id FOR UPDATE',
    'IF used_bytes + p_file_size_bytes > p_storage_limit_bytes',
    'upload_finalized_at = now()',
    'SET storage_bytes_used = used_bytes + p_file_size_bytes',
  ], 'upload integrity migration');
});

test('song deletion releases finalized bytes atomically and never underflows quota', () => {
  const migration = compactSql('supabase/migrations/20260812201000_song_deletion_storage_accounting.sql');

  assertIncludesAll(migration, [
    'WHERE id = p_song_id AND account_id = p_account_id FOR UPDATE',
    'WHERE song_id = p_song_id FOR UPDATE',
    'WHEN upload_finalized_at IS NOT NULL THEN greatest(coalesce(file_size_bytes, 0), 0)',
    'WHERE id = p_account_id FOR UPDATE',
    'SET storage_bytes_used = greatest(0, coalesce(storage_bytes_used, 0) - bytes_to_release)',
    'DELETE FROM public.songs WHERE id = p_song_id AND account_id = p_account_id',
  ], 'song deletion migration');
});

test('version deletion is owner-only, keeps one version and releases bytes atomically', () => {
  const route = read('app/api/versions/[versionId]/route.ts');
  assertIncludesAll(route, [
    "workspaceId !== resolved.identity.workspaceId",
    "resolved.identity.membershipRole !== 'owner'",
    "supabaseServer.rpc('delete_version_and_release_storage'",
    "p_account_id: resolved.identity.workspaceId",
    "removeStorageObjects('song-files', audioPath ? [audioPath] : [])",
  ], 'version deletion route');

  const migration = compactSql('supabase/migrations/20261202090000_delete_version_and_release_storage.sql');
  assertIncludesAll(migration, [
    'WHERE id = target_song_id AND account_id = p_account_id FOR UPDATE',
    'WHERE song_id = target_song_id FOR UPDATE',
    'AND sv.upload_finalized_at IS NOT NULL',
    "RAISE EXCEPTION 'A song must keep at least one version' USING ERRCODE = '23514'",
    'WHERE id = p_account_id FOR UPDATE',
    'SET storage_bytes_used = greatest(0, coalesce(storage_bytes_used, 0) - bytes_to_release)',
    'DELETE FROM public.song_versions WHERE id = p_version_id',
    'REVOKE ALL ON FUNCTION public.delete_version_and_release_storage(UUID, UUID) FROM PUBLIC, anon, authenticated',
    'GRANT EXECUTE ON FUNCTION public.delete_version_and_release_storage(UUID, UUID) TO service_role',
  ], 'version deletion migration');
});

test('privileged upload and deletion functions remain service-role-only', () => {
  const migrations = [
    compactSql('supabase/migrations/20260811130000_version_upload_integrity.sql'),
    compactSql('supabase/migrations/20260812201000_song_deletion_storage_accounting.sql'),
  ].join(' ');
  const functions = [
    'public.create_song_version_upload(UUID, UUID, TEXT, TEXT, TEXT, TEXT, BIGINT, TEXT)',
    'public.finalize_song_version_upload(UUID, UUID, BIGINT, BIGINT)',
    'public.delete_song_and_release_storage(UUID, UUID)',
  ];

  for (const functionName of functions) {
    assert.ok(
      migrations.includes(`REVOKE ALL ON FUNCTION ${functionName} FROM PUBLIC, anon, authenticated`),
      `${functionName} must be revoked from browser-facing roles`
    );
    assert.ok(
      migrations.includes(`GRANT EXECUTE ON FUNCTION ${functionName} TO service_role`),
      `${functionName} must be granted only to service_role`
    );
  }
});

test('workspace invitations remain behind the server-only database boundary', () => {
  const hardeningMigration = compactSql('supabase/migrations/20261011161736_harden_account_invites_access.sql');
  const acceptanceMigration = compactSql('supabase/migrations/20261024165859_accept_workspace_invite_atomically.sql');
  const route = read('app/api/invites/[token]/accept/route.ts');
  const invites = read('lib/accountInvites.ts');

  assertIncludesAll(hardeningMigration, [
    'alter table public.account_invites enable row level security',
    'revoke all privileges on table public.account_invites from anon, authenticated',
    "alter function public.account_invites_sync_derived_fields() set search_path = ''",
    'revoke execute on function public.account_invites_sync_derived_fields() from public, anon, authenticated',
  ], 'account invite hardening');
  assertIncludesAll(acceptanceMigration, [
    'create or replace function public.accept_workspace_invite_atomically(',
    'security invoker',
    "set search_path = ''",
    'for update',
    'on conflict on constraint account_members_pkey do nothing',
    "where invite.id = v_invite.id and invite.status = 'pending'",
    'from public, anon, authenticated, service_role',
    'to service_role',
  ], 'atomic account invite acceptance');
  assert.doesNotMatch(acceptanceMigration, /security definer/iu);
  assertIncludesAll(invites, [
    "supabaseServer.rpc('accept_workspace_invite_atomically'",
    'p_invite_token: params.inviteToken',
    'p_user_id: params.userId',
    'p_user_email: params.userEmail',
    'data.length === 1',
  ], 'atomic invite result boundary');
  assertIncludesAll(route, [
    'await acceptWorkspaceInviteAtomically({',
    "acceptance.result === 'email_mismatch'",
    "acceptance.result === 'already_used'",
    'writeActiveWorkspaceCookie(response, acceptance.accountId)',
  ], 'atomic invite route');
  assert.doesNotMatch(route, /createWorkspaceMembership|markInviteAccepted/u);
});

test('runtime image dependencies use the patched security releases', () => {
  const packageJson = JSON.parse(read('package.json'));

  assert.equal(packageJson.dependencies.next, '15.5.29');
  assert.equal(packageJson.dependencies.sharp, '0.35.5');
  assert.equal(packageJson.devDependencies['eslint-config-next'], '15.5.29');
  assert.equal(packageJson.overrides.sharp, '0.35.5');
});

test('email confirmation state stays short-lived and server-only', () => {
  const migration = compactSql('supabase/migrations/20261013171251_create_email_auth_flows.sql');

  assertIncludesAll(migration, [
    'create table public.email_auth_flows',
    "check (purpose in ('signup', 'recovery'))",
    "expires_at <= created_at + interval '1 hour'",
    'create index email_auth_flows_expires_at_idx on public.email_auth_flows (expires_at)',
    'alter table public.email_auth_flows enable row level security',
    'revoke all privileges on table public.email_auth_flows from public, anon, authenticated, service_role',
    'grant select, insert, delete on table public.email_auth_flows to service_role',
  ], 'email auth flow migration');
});

test('RLS cleanup removes blanket policies and its rollback cannot restore them', () => {
  const migration = compactSql('supabase/migrations/20260812200000_remove_permissive_rls_policies.sql');
  const rollback = compactSql('migrations/20260520_rls_policies_down.sql');

  assertIncludesAll(migration, [
    'DROP POLICY IF EXISTS "Enable read access for all users" ON public.songs',
    'DROP POLICY IF EXISTS "settings_authenticated_all" ON public.settings',
  ], 'RLS cleanup migration');
  assert.doesNotMatch(rollback, /CREATE\s+POLICY/iu);
  assert.match(rollback, /restoring blanket RLS policies is unsafe/iu);
});


test('new audio uploads accept the inclusive 50 MB limit and reject anything larger', async () => {
  const policy = await import(pathToFileURL(path.join(repoRoot, 'lib/audioUploadPolicy.mjs')).href);
  const limit = 50 * 1024 * 1024;
  assert.equal(policy.MAX_AUDIO_SIZE_BYTES, limit);
  for (const fileSize of [limit - 1, limit]) {
    assert.equal(policy.validateAudioUploadMetadata({ fileName: 'mix.wav', fileSize, contentType: 'audio/wav' }).ok, true);
  }
  for (const fileSize of [limit + 1, 200 * 1024 * 1024]) {
    assert.equal(policy.validateAudioUploadMetadata({ fileName: 'mix.wav', fileSize, contentType: 'audio/wav' }).reason, 'too_large');
  }
});

test('dashboard return paints the same user and workspace cache while the canonical request runs', () => {
  const dashboard = read('app/dashboard/page.tsx');
  const scopeCache = read('lib/dashboardScopeCache.ts');
  const switcher = read('components/WorkspaceSwitcher.tsx');

  assertOrdered(dashboard, [
    "const responsePromise = fetch('/api/dashboard'",
    'await restoreCachedDashboard(performanceTrace)',
    'const response = await responsePromise;',
    'writeDashboardScope(payload);',
  ], 'dashboard starts the canonical request before painting cached songs');
  assertIncludesAll(dashboard, [
    'const userId = data.session?.user?.id;',
    'readDashboardScope<AccountPlan>(userId)',
    'getSongCacheKey(userId, scope.workspaceId)',
    'if (!performanceTrace?.bypassCache)',
  ], 'cached paint is scoped to the signed-in user and their last workspace');
  assertIncludesAll(scopeCache, [
    'parsed.identity?.userId !== userId',
    'parsed.identity.workspaceId !== parsed.workspaceId',
  ], 'scope entries are rejected unless they match the session user');
  assertOrdered(dashboard, ['clearDashboardScopes();', 'clearAuth();'], 'dashboard sign-out clears the cached scope');
  assertOrdered(switcher, ['clearDashboardScopes();', 'window.location.reload();'], 'workspace switch clears the cached scope first');
});
