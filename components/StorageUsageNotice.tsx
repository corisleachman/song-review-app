'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { trackPlanEvent } from '@/lib/planEventsClient';
import {
  type AccountPlan,
  formatStorageBytes,
  getNextPlan,
  getNextPlanBenefit,
  getPlanDisplayName,
  getStorageLimitLabel,
  getStoragePercent,
  normalizeAccountPlan,
} from '@/lib/plans';
import styles from './StorageUsageNotice.module.css';

// Owner-only, dismissible storage warning for the dashboard (B04).
// Appears at 80% and again at 95%; each level is dismissed separately and
// remembered per workspace in this browser.

const WARNING_LEVELS = [95, 80] as const;

interface StorageUsageNoticeProps {
  workspaceId: string | null;
  isOwner: boolean;
  plan: AccountPlan | null;
  storageBytesUsed: number | null;
}

function dismissalKey(workspaceId: string, level: number) {
  return `song-room-storage-notice:${workspaceId}:${level}`;
}

function readDismissed(workspaceId: string, level: number) {
  try {
    return window.localStorage.getItem(dismissalKey(workspaceId, level)) === '1';
  } catch {
    return false;
  }
}

// Usage comes from the canonical /api/dashboard response (owners only).
export default function StorageUsageNotice({ workspaceId, isOwner, plan, storageBytesUsed }: StorageUsageNoticeProps) {
  const [state, setState] = useState<{
    plan: AccountPlan;
    used: number;
    percent: number;
    level: number;
  } | null>(null);

  useEffect(() => {
    if (!workspaceId || !isOwner || storageBytesUsed === null) {
      setState(null);
      return;
    }
    const resolvedPlan = normalizeAccountPlan(plan);
    const percent = getStoragePercent(resolvedPlan, storageBytesUsed);
    const level = WARNING_LEVELS.find(candidate => percent >= candidate);
    if (!level || readDismissed(workspaceId, level)) {
      setState(null);
      return;
    }
    setState({ plan: resolvedPlan, used: storageBytesUsed, percent: Math.min(percent, 100), level });
  }, [workspaceId, isOwner, plan, storageBytesUsed]);

  useEffect(() => {
    if (!state || !workspaceId) return;
    trackPlanEvent('upgrade_prompt_shown', 'storage_warning', {
      onceKey: `storage_warning:${workspaceId}:${state.level}`,
    });
  }, [state, workspaceId]);

  if (!state || !workspaceId) return null;

  const nextPlan = getNextPlan(state.plan);
  const benefit = getNextPlanBenefit(state.plan);

  const dismiss = () => {
    try {
      window.localStorage.setItem(dismissalKey(workspaceId, state.level), '1');
    } catch {
      // ignore: the notice simply comes back next visit
    }
    trackPlanEvent('upgrade_prompt_dismissed', 'storage_warning');
    setState(null);
  };

  return (
    <div className={styles.notice} role="status">
      <div className={styles.copy}>
        <strong className={styles.title}>
          {state.percent >= 100
            ? 'Your storage is full'
            : `You’ve used ${state.percent}% of your storage`}
        </strong>
        <span className={styles.detail}>
          {formatStorageBytes(state.used)} of {getStorageLimitLabel(state.plan)} on {getPlanDisplayName(state.plan)}.
          {' '}
          {benefit ?? 'Delete old versions or songs to free up space.'}
        </span>
        <div className={styles.meter} aria-hidden="true">
          <span style={{ width: `${state.percent}%` }} />
        </div>
      </div>
      <div className={styles.actions}>
        {nextPlan && (
          <Link
            href={`/upgrade?plan=${nextPlan}`}
            className={styles.primary}
            onClick={() => trackPlanEvent('upgrade_prompt_selected', 'storage_warning', {
              targetPlan: nextPlan === 'pro' || nextPlan === 'studio' ? nextPlan : null,
            })}
          >
            See {getPlanDisplayName(nextPlan)}
          </Link>
        )}
        <button type="button" className={styles.dismiss} onClick={dismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
