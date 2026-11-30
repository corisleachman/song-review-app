import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Every user's song page and lock-screen player used to say "Polite Rebels",
// the owner's band. The workspace name stands in for the artist now.
const files = [
  'app/songs/[id]/versions/[versionId]/page.tsx',
  'app/dashboard/page.tsx',
  'app/settings/workspace/page.tsx',
];

test('no app screen hard-codes the owner band as the artist', () => {
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /Polite Rebels|Rebel HQ/, file);
  }
});

test('the song page shows the workspace name as the artist', () => {
  const page = readFileSync(files[0], 'utf8');
  assert.match(page, /\{artistName && <p className=\{styles\.heroArtist\}>\{artistName\}<\/p>\}/);
  assert.match(page, /artist: workspaceNameRef\.current/);
});

test('an automatic "<name>\'s Workspace" name is not shown as the artist', async () => {
  const source = readFileSync('lib/artistName.ts', 'utf8');
  const fn = new Function(`${source.replace(/export /g, '').replace(/: string \| null \| undefined/, '').replace(/\): string \{/, ') {')}; return artistNameFromWorkspace;`)();
  assert.equal(fn('Polite Rebels'), 'Polite Rebels');
  assert.equal(fn("Coris Leachman's Workspace"), '');
  assert.equal(fn('Coris’s workspace'), '');
  assert.equal(fn('  '), '');
  assert.equal(fn(null), '');
});
