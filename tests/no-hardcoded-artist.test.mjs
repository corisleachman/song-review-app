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
  assert.match(page, /\{workspaceNameForNav && <p className=\{styles\.heroArtist\}>\{workspaceNameForNav\}<\/p>\}/);
  assert.match(page, /artist: workspaceNameRef\.current/);
});
