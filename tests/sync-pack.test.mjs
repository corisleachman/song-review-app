import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  isSyncSlot,
  isSyncToken,
  normalizeSyncDetails,
  normalizeSyncEmail,
  normalizeSyncFileUrl,
  normalizeSyncLabel,
  syncDownloadFileName,
} from '../lib/syncPackCore.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(path.join(root, file), 'utf8');

test('sync pack links only redirect to known file hosts over https', () => {
  assert.equal(normalizeSyncFileUrl('https://www.dropbox.com/scl/fi/abc/song.wav?dl=0'), 'https://www.dropbox.com/scl/fi/abc/song.wav?dl=0');
  assert.equal(normalizeSyncFileUrl('https://drive.google.com/file/d/123/view'), 'https://drive.google.com/file/d/123/view');
  assert.equal(normalizeSyncFileUrl('https://we.tl/t-abc'), 'https://we.tl/t-abc');
  assert.equal(normalizeSyncFileUrl(''), '');
  assert.equal(normalizeSyncFileUrl(undefined), '');
  assert.equal(normalizeSyncFileUrl('http://www.dropbox.com/x'), null);
  assert.equal(normalizeSyncFileUrl('https://evil.example/x'), null);
  assert.equal(normalizeSyncFileUrl('https://dropbox.com.evil.example/x'), null);
  assert.equal(normalizeSyncFileUrl('https://notdropbox.com/x'), null);
  assert.equal(normalizeSyncFileUrl('https://user:pw@dropbox.com/x'), null);
  assert.equal(normalizeSyncFileUrl('javascript:alert(1)'), null);
  assert.equal(normalizeSyncFileUrl(42), null);
});

test('sync pack tokens, slots and labels are validated', () => {
  assert.equal(isSyncToken('AbCdEfGhIjKlMnOpQrStUv'), true);
  assert.equal(isSyncToken('short'), false);
  assert.equal(isSyncToken('AbCdEfGhIjKlMnOpQrSt/v'), false);
  assert.equal(isSyncSlot('instrumental_wav'), true);
  assert.equal(isSyncSlot('stems'), false);
  assert.equal(normalizeSyncLabel('  Sarah   at Mophonics '), 'Sarah at Mophonics');
  assert.equal(normalizeSyncLabel(''), null);
  assert.equal(normalizeSyncLabel('x'.repeat(81)), null);
});

test('sync contact email is optional but must look like an address', () => {
  assert.equal(normalizeSyncEmail(''), '');
  assert.equal(normalizeSyncEmail(' sync@band.com '), 'sync@band.com');
  assert.equal(normalizeSyncEmail('not an email'), null);
  assert.equal(normalizeSyncEmail('a@b'), null);
});

test('sync track details are cleaned and writer splits must add up to 100', () => {
  const ok = normalizeSyncDetails({
    artist: ' Polite Rebels ', bpm: '92', key: 'D minor', oneStop: true, explicit: false,
    writers: [
      { name: 'Coris', share: '50', pro: 'PRS', ipi: '' },
      { name: 'Al', share: 50, pro: 'PRS', ipi: '123' },
      { name: '', share: '', pro: '', ipi: '' },
    ],
    unknownField: 'dropped',
  });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.details, {
    artist: 'Polite Rebels', key: 'D minor', bpm: 92, explicit: false, oneStop: true,
    writers: [{ name: 'Coris', share: 50, pro: 'PRS', ipi: '' }, { name: 'Al', share: 50, pro: 'PRS', ipi: '123' }],
  });

  assert.equal(normalizeSyncDetails({ writers: [{ name: 'A', share: 60 }, { name: 'B', share: 30 }] }).ok, false);
  // Unknown shares are allowed: the total is only checked once every share is in.
  assert.equal(normalizeSyncDetails({ writers: [{ name: 'A', share: 60 }, { name: 'B' }] }).ok, true);
  assert.equal(normalizeSyncDetails({ writers: [{ name: '', share: 50 }] }).ok, false);
  assert.equal(normalizeSyncDetails({ bpm: 'fast' }).ok, false);
  assert.equal(normalizeSyncDetails({ lyrics: 'x'.repeat(8001) }).ok, false);
  assert.equal(normalizeSyncDetails({ oneStop: 'yes' }).ok, false);
  assert.equal(normalizeSyncDetails([]).ok, false);
  // A known subtotal over 100 is rejected even while a share is still blank.
  assert.equal(normalizeSyncDetails({ writers: [{ name: 'A', share: 80 }, { name: 'B', share: 60 }, { name: 'C' }] }).ok, false);
  // Long non-Latin lyrics that fit the character limit but not the database byte cap get a 400, not a 500.
  assert.equal(normalizeSyncDetails({ lyrics: '\u4e2d'.repeat(7000) }).ok, false);
  assert.equal(normalizeSyncDetails({ lyrics: '\u4e2d'.repeat(5000) }).ok, true);
});

test('sync download names are safe for every OS', () => {
  assert.equal(syncDownloadFileName('Paper/Lanterns', 'Full mix', 'MP3'), 'Paper Lanterns - Full mix.mp3');
  assert.equal(syncDownloadFileName(null, 'Full mix', '../x'), 'Song - Full mix');
});

test('sync pack management is owner-only and public routes never confirm a missing link', () => {
  const owner = read('lib/syncPackOwner.ts');
  assert.match(owner, /membershipRole !== 'owner'/);
  assert.match(owner, /readOwnerSong\(songId, resolved\.identity\.workspaceId\)/);
  for (const file of [
    'app/api/songs/[songId]/sync-pack/route.ts',
    'app/api/songs/[songId]/sync-pack/links/route.ts',
    'app/api/songs/[songId]/sync-pack/links/[linkId]/route.ts',
  ]) assert.match(read(file), /requireOwnerSong\(songId\)/, file);
  assert.match(read('app/api/workspace/sync-contact/route.ts'), /membershipRole !== 'owner'/);

  const lib = read('lib/syncPack.ts');
  // A link works only while both it and its pack are on.
  assert.match(lib, /if \(!link \|\| !link\.enabled\) return null;/);
  assert.match(lib, /if \(!pack \|\| !pack\.enabled\) return null;/);
  for (const file of [
    'app/api/public/sync/[token]/route.ts',
    'app/api/public/sync/[token]/audio/route.ts',
    'app/api/public/sync/[token]/artwork/route.ts',
    'app/api/public/sync/[token]/download/[slot]/route.ts',
  ]) {
    const source = read(file);
    assert.match(source, /isSyncToken\(token\)/, file);
    assert.match(source, /resolveSyncLink\(token\)/, file);
  }
  // Pasted links are re-checked before every redirect.
  assert.match(read('app/api/public/sync/[token]/download/[slot]/route.ts'), /normalizeSyncFileUrl\(stored\)/);
  assert.match(read('middleware.ts'), /pathname\.startsWith\('\/sync\/'\)/);
});

test('sync pack tables are closed to client roles', () => {
  const migration = read('supabase/migrations/20261216180000_sync_packs.sql');
  for (const table of ['sync_packs', 'sync_pack_links', 'sync_pack_events', 'workspace_sync_settings']) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security;`));
    assert.match(migration, new RegExp(`revoke all on table public\\.${table} from anon, authenticated;`));
    assert.doesNotMatch(migration, new RegExp(`create policy[^;]*on public\\.${table}`, 'i'));
  }
});

test('sync pages keep their bearer token out of analytics and allow room for lyrics', () => {
  const consent = read('public/cookie-consent.js');
  assert.match(consent, /NO_ANALYTICS_PATHS = \[\/\^\\\/sync\\\/\/\]/);
  assert.match(consent, /function loadAnalytics\(\) \{\n    if \(isNoAnalyticsPage\(\)\) return;/);
  assert.match(consent, /function showBanner\(\) \{\n    if \(isNoAnalyticsPage\(\)\) return;/);
  const route = read('app/api/songs/[songId]/sync-pack/route.ts');
  assert.match(route, /readCollaborationInput\(req, SYNC_PACK_BODY_LIMIT\)/);
  const owner = read('lib/syncPackOwner.ts');
  assert.doesNotMatch(owner, /\.limit\(2000\)/);
});
