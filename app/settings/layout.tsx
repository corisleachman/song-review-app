'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import UpgradeModal from '@/components/UpgradeModal';
import { SettingsProvider, useSettingsData, useSettingsActions } from '@/lib/settingsContext';
import styles from './settings.module.css';

// ── Nav items ────────────────────────────────────────────────────

interface NavItem {
  label: string;
  href: string;
  ownerOnly: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Workspace',     href: '/settings/workspace',    ownerOnly: true  },
  { label: 'Plan & Billing', href: '/settings/plan',        ownerOnly: true  },
  { label: 'Collaborators', href: '/settings/collaborators', ownerOnly: true  },
  { label: 'Referrals',     href: '/settings/referrals',    ownerOnly: false },
  { label: 'Appearance',    href: '/settings/appearance',   ownerOnly: false },
  { label: 'Privacy & cookies', href: '/settings/privacy',  ownerOnly: false },
];

const SECURITY_NAV_ITEM: NavItem = {
  label: 'Account security',
  href: '/settings/security',
  ownerOnly: false,
};

// ── Inner layout (has access to context) ─────────────────────────

function SettingsLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { identityLabel, avatarUrl, workspaceName, workspaceImageUrl, workspacePlan, membershipRole, isOwner, loading, error, isLegacyFallback } = useSettingsData();
  const { upgradeModalType, setUpgradeModalType } = useSettingsActions();
  const [passwordManagementEnabled, setPasswordManagementEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/email/config', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then((config: { passwordManagementEnabled?: boolean } | null) => {
        if (active) setPasswordManagementEnabled(config?.passwordManagementEnabled === true);
      })
      .catch(() => { if (active) setPasswordManagementEnabled(false); });
    return () => { active = false; };
  }, []);

  const visibleNav = [...NAV_ITEMS, ...(passwordManagementEnabled ? [SECURITY_NAV_ITEM] : [])]
    .filter(item => !item.ownerOnly || isOwner);
  const activeNav = visibleNav.find(
    item => pathname === item.href || pathname?.startsWith(item.href + '/'),
  );

  return (
    <AppShell
      label={identityLabel || 'User'}
      plan={workspacePlan}
      workspaceName={workspaceName}
      workspaceImageUrl={workspaceImageUrl}
      membershipRole={membershipRole}
      avatarUrl={avatarUrl}
    >
      <div className={styles.settingsShell}>
        {/* ── Left nav ── */}
        <aside className={styles.settingsNav}>
          <div className={styles.settingsNavHeader}>
            <Link href="/dashboard" className={styles.backButton}>← Back</Link>
            <h1 className={styles.settingsTitle}>Settings</h1>
          </div>
          <nav className={styles.settingsNavList}>
            {loading ? null : visibleNav.map(item => {
              const active = pathname === item.href || pathname?.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.settingsNavItem} ${active ? styles.settingsNavItemActive : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className={styles.settingsSectionPicker}>
            <label htmlFor="settings-section">Settings section</label>
            <select
              id="settings-section"
              className={styles.settingsSectionSelect}
              value={activeNav?.href ?? ''}
              disabled={loading}
              onChange={(event) => router.push(event.target.value)}
            >
              {!activeNav && <option value="">Choose a section</option>}
              {visibleNav.map(item => (
                <option key={item.href} value={item.href}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {identityLabel && (
            <p className={styles.settingsNavFooter}>Signed in as {identityLabel}</p>
          )}
        </aside>

        {/* ── Content panel ── */}
        <main className={styles.settingsContent}>
          {/* Without this, a failed load fell through to the member view, so an
              owner saw "You are a member" and lost the owner-only sections. */}
          {!loading && error ? (
            <div className={styles.sectionContainer} role="alert">
              <div className={styles.sectionHeading}>
                <h2>Settings didn&apos;t load</h2>
                <p>{isLegacyFallback ? error : `${error} Check your connection and try again.`}</p>
              </div>
              <div>
                <button type="button" className={styles.loadRetry} onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            </div>
          ) : children}
        </main>
      </div>

      <UpgradeModal
        isOpen={upgradeModalType !== null}
        type={upgradeModalType ?? 'collaborators'}
        onClose={() => setUpgradeModalType(null)}
      />
    </AppShell>
  );
}

// ── Exported layout ──────────────────────────────────────────────

export const dynamic = 'force-dynamic';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <SettingsLayoutInner>{children}</SettingsLayoutInner>
    </SettingsProvider>
  );
}
