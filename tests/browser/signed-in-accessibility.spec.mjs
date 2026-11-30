import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './axe-helper.mjs';

// Signed-in pages had no automated WCAG 2.1 AA check; this runs axe against
// mocked API responses so no hosted account or data is needed.
const identity = {
  authorName: 'Fixture', userId: 'fixture-user', workspaceId: 'workspace-1', workspaceName: 'Workspace 1',
  membershipRole: 'owner', displayName: 'Fixture User', email: 'fixture@example.test',
};
const songs = [1, 2, 3].map(i => ({
  id: `song-${i}`, title: `Song ${i}`, status: 'in_progress', image_url: null,
  created_at: '2026-11-01T00:00:00Z', updated_at: '2026-11-01T00:00:00Z',
}));

for (const path of ['/dashboard', '/settings', '/settings/appearance', '/upload', '/playlists']) {
  test(`signed-in ${path} has no WCAG 2.1 AA violations`, async ({ page }) => {
    await page.context().addCookies([
      { name: 'song_review_auth', value: 'test-auth', domain: '127.0.0.1', path: '/' },
      { name: 'song_review_identity', value: 'test-identity', domain: '127.0.0.1', path: '/' },
    ]);
    await page.addInitScript(() => localStorage.setItem('tsr_analytics_consent', 'rejected'));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.hostname !== '127.0.0.1') return route.abort();
      if (url.pathname === '/api/dashboard') return route.fulfill({ json: { identity, workspace: { plan: 'free' }, songs, actions: [] } });
      if (url.pathname === '/api/auth/bootstrap') return route.fulfill({ json: { identity } });
      if (url.pathname === '/api/workspaces') {
        return route.fulfill({ json: { currentWorkspaceId: 'workspace-1', workspaces: [
          { id: 'workspace-1', name: 'Workspace 1', isActive: true, role: 'owner', plan: 'free', songCount: 3 },
        ] } });
      }
      if (url.pathname.startsWith('/api/')) return route.fulfill({ json: {} });
      return route.continue();
    });
    await page.goto(path);
    await expect(page.locator('main, [class*="page"], body').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoAxeViolations(page);
  });
}
