import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const dir = 'app/songs/[id]/versions/[versionId]';

test('opening a song shows the page skeleton, not the full-screen logo animation (B02)', () => {
  const page = readFileSync(`${dir}/page.tsx`, 'utf8');
  assert.match(page, /if \(loading\) return <VersionPageSkeleton \/>;/);
  assert.doesNotMatch(page, /strokeDasharray/);

  assert.ok(existsSync(`${dir}/loading.tsx`), 'the version route needs its own loading.tsx');
  assert.match(readFileSync(`${dir}/loading.tsx`, 'utf8'), /VersionPageSkeleton/);
});

test('the dashboard hands the clicked song to the skeleton', () => {
  const dashboard = readFileSync('app/dashboard/page.tsx', 'utf8');
  assert.match(dashboard, /rememberSongPreview\(\{ id: song\.id, title: song\.title/);

  const preview = readFileSync('lib/songPreview.ts', 'utf8');
  assert.match(preview, /startsWith\('\/api\/media\/artwork\?'\)/, 'only the app artwork route is trusted');
});
