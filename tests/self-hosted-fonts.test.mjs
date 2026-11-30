import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const globals = readFileSync(new URL('../styles/globals.css', import.meta.url), 'utf8');

// A CSS @import placed after other rules is ignored by browsers. That silently
// stopped DM Sans loading in the app, so fonts are self-hosted instead.
test('global styles self-host the app fonts with no ignored @import', () => {
  assert.doesNotMatch(globals, /^\s*@import/m);
  assert.doesNotMatch(globals, /fonts\.googleapis\.com|raw\.githubusercontent\.com/);
  for (const family of ['DM Sans', 'ThunderLC']) assert.match(globals, new RegExp(`font-family: '${family}'`));
});

test('every font file named in global styles exists in public/', () => {
  const urls = [...globals.matchAll(/url\('(\/[^']+\.woff2)'\)/g)].map(m => m[1]);
  assert.ok(urls.length >= 8, `expected the self-hosted font files, found ${urls.length}`);
  for (const url of urls) assert.ok(existsSync(new URL(`../public${url}`, import.meta.url)), `${url} is missing`);
});

test('legal pages no longer load fonts from GitHub or Google', () => {
  for (const page of ['privacy', 'terms', 'trust']) {
    const src = readFileSync(new URL(`../app/${page}/page.tsx`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /raw\.githubusercontent\.com\/[^"]+\/fonts|fonts\.googleapis\.com|github\.io\/[^"]+\/fonts/, page);
  }
});

test('no stylesheet asks for the unloaded Outfit font', () => {
  for (const file of ['app/settings/settings.module.css', 'app/upgrade/upgrade.module.css', 'app/identify/identify.module.css']) {
    assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /'Outfit'/, file);
  }
});

test('login background photos are served by the app, not GitHub', () => {
  const login = readFileSync(new URL('../app/login/page.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(login, /raw\.githubusercontent\.com/);
  const paths = [...login.matchAll(/'(\/login-backgrounds\/[^']+)'/g)].map(m => m[1]);
  assert.equal(paths.length, 6);
  for (const path of paths) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), `${path} is missing`);
});
