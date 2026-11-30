import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const topics = JSON.parse(readFileSync(new URL('../seo/topics.json', import.meta.url), 'utf8'));

function loadSitemap() {
  const source = ts.transpileModule(readFileSync(new URL('../app/sitemap.ts', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', source)(name => {
    assert.equal(name, '../seo/topics.json');
    return topics;
  }, module, module.exports);
  return module.exports.default;
}

test('sitemap lists every published SEO guide, and each one has a page', () => {
  const urls = loadSitemap()().map(entry => entry.url);
  const published = topics.topics.filter(topic => topic.status === 'published');
  assert.ok(published.length > 0);
  for (const topic of published) {
    assert.ok(urls.some(url => url.endsWith(`/blog/${topic.slug}.html`)), `${topic.slug} missing from sitemap`);
    assert.ok(existsSync(new URL(`../public/blog/${topic.slug}.html`, import.meta.url)), `${topic.slug}.html missing`);
  }
  assert.equal(urls.filter(url => url.includes('/blog/')).length, published.length);
});

test('blog index canonical matches the sitemap /blog URL (B15)', () => {
  const urls = loadSitemap()().map(entry => entry.url);
  assert.ok(urls.some(url => url.endsWith('/blog')));
  assert.match(readFileSync(new URL('../public/blog/index.html', import.meta.url), 'utf8'), /<link rel="canonical" href="https:\/\/www\.song-room\.live\/blog">/);
  assert.match(readFileSync(new URL('../scripts/generate-seo-article.mjs', import.meta.url), 'utf8'), /<link rel="canonical" href="\$\{SITE_URL\}\/blog">/);
});
