'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDialogFocus } from '@/lib/useDialogFocus';
import { trackPlanEvent } from '@/lib/planEventsClient';
import styles from './UpgradeModal.module.css';
import {
  type AccountPlan,
  type PlanLimitType,
  formatStorageBytes,
  getNextPlan,
  getNextPlanBenefit,
  getPlanDisplayName,
  getStorageLimitLabel,
  normalizeAccountPlan,
} from '@/lib/plans';

interface UpgradeModalProps {
  isOpen: boolean;
  type: PlanLimitType;
  onClose: () => void;
}

interface WorkspaceUsage {
  plan: AccountPlan;
  viewerRole: 'owner' | 'member';
  ownerName: string | null;
  storageBytesUsed: number;
  storageLimitBytes: number;
  collaboratorsUsed: number | null;
  collaboratorLimit: number | null;
}

async function loadUsage(signal: AbortSignal): Promise<WorkspaceUsage | null> {
  const response = await fetch('/api/workspace/usage', { cache: 'no-store', signal });
  if (!response.ok) return null;
  const payload = await response.json().catch(() => null) as Partial<WorkspaceUsage> | null;
  if (!payload || (payload.viewerRole !== 'owner' && payload.viewerRole !== 'member')) return null;
  return {
    plan: normalizeAccountPlan(payload.plan),
    viewerRole: payload.viewerRole,
    ownerName: typeof payload.ownerName === 'string' ? payload.ownerName : null,
    storageBytesUsed: typeof payload.storageBytesUsed === 'number' ? payload.storageBytesUsed : 0,
    storageLimitBytes: typeof payload.storageLimitBytes === 'number' ? payload.storageLimitBytes : 0,
    collaboratorsUsed: typeof payload.collaboratorsUsed === 'number' ? payload.collaboratorsUsed : null,
    collaboratorLimit: typeof payload.collaboratorLimit === 'number' ? payload.collaboratorLimit : null,
  };
}

function getOwnerCopy(type: PlanLimitType, usage: WorkspaceUsage | null) {
  const plan = usage?.plan ?? 'free';
  const nextPlan = getNextPlan(plan);
  const benefit = getNextPlanBenefit(plan);

  if (type === 'collaborators') {
    const limit = usage?.collaboratorLimit ?? 5;
    return {
      title: `You’ve reached ${limit} collaborators`,
      usage: `${getPlanDisplayName(plan)} workspaces include up to ${limit} collaborators, and pending invites count toward that.`,
      benefit,
      housekeeping: 'You can also revoke a pending invite or remove a member to free up a place.',
      nextPlan,
    };
  }

  const usageLine = usage
    ? `This file won’t fit. Your workspace has used ${formatStorageBytes(usage.storageBytesUsed)} of its ${getStorageLimitLabel(plan)} ${getPlanDisplayName(plan)} storage.`
    : 'This file won’t fit in your remaining storage.';

  return {
    title: 'You’re out of storage',
    usage: usageLine,
    benefit,
    housekeeping: 'Or free up space by deleting old versions or songs you no longer need.',
    nextPlan,
  };
}

function getMemberCopy(type: PlanLimitType, usage: WorkspaceUsage | null) {
  const owner = usage?.ownerName || 'the workspace owner';
  if (type === 'collaborators') {
    return {
      title: 'This workspace is full',
      body: `It has reached its collaborator limit. Let ${owner} know: they can upgrade the plan or free up a place.`,
    };
  }
  const usageLine = usage
    ? `It has used ${formatStorageBytes(usage.storageBytesUsed)} of its ${getStorageLimitLabel(usage.plan)} storage, so this file can’t be added.`
    : 'It doesn’t have enough storage left for this file.';
  return {
    title: 'This workspace is out of storage',
    body: `${usageLine} Let ${owner} know: they can upgrade the plan or free up space.`,
  };
}

export default function UpgradeModal({
  isOpen,
  type,
  onClose,
}: UpgradeModalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [usage, setUsage] = useState<WorkspaceUsage | null>(null);
  const [usageLoaded, setUsageLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    setUsageLoaded(false);
    loadUsage(controller.signal)
      .then(result => {
        if (controller.signal.aborted) return;
        setUsage(result);
        setUsageLoaded(true);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setUsage(null);
        setUsageLoaded(true);
      });
    return () => controller.abort();
  }, [isOpen, type]);

  const isMember = usage?.viewerRole === 'member';
  // Sales actions only once ownership is positively confirmed.
  const isConfirmedOwner = usage?.viewerRole === 'owner';

  // Record one impression per opening, once we know who is looking.
  useEffect(() => {
    if (!isOpen || !usageLoaded) return;
    trackPlanEvent('upgrade_prompt_shown', type, { onceKey: `${type}:${Date.now()}` });
  }, [isOpen, usageLoaded, type]);

  const handleDismiss = () => {
    if (usageLoaded) trackPlanEvent('upgrade_prompt_dismissed', type);
    onClose();
  };

  useDialogFocus(isOpen, handleDismiss, dialogRef);

  if (!isOpen) return null;

  // Until we know whether the viewer owns the workspace, show neutral copy
  // with no sales action, so members never see an upgrade CTA.
  if (!isConfirmedOwner) {
    const neutralTitle = type === 'collaborators' ? 'This workspace is full' : 'Not enough storage';
    const copy = isMember
      ? getMemberCopy(type, usage)
      : !usageLoaded
      ? { title: neutralTitle, body: 'Checking your plan\u2026' }
      : {
          title: neutralTitle,
          body: type === 'collaborators'
            ? 'This workspace has reached its collaborator limit. The workspace owner can upgrade the plan or free up a place.'
            : 'There isn\u2019t enough storage left for this file. The workspace owner can upgrade the plan or free up space.',
        };
    return (
      <div
        className={styles.overlay}
        onClick={event => {
          if (event.target === event.currentTarget) handleDismiss();
        }}
      >
        <div
          ref={dialogRef}
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-modal-title"
          aria-describedby="upgrade-modal-description"
          aria-busy={!usageLoaded}
          tabIndex={-1}
        >
          <h2 id="upgrade-modal-title" className={styles.title}>{copy.title}</h2>
          <p id="upgrade-modal-description" className={styles.body}>{copy.body}</p>
          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={handleDismiss}>
              {usageLoaded ? 'OK' : 'Not now'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const copy = getOwnerCopy(type, usage);

  const handleSeePlans = () => {
    trackPlanEvent('upgrade_prompt_selected', type, {
      targetPlan: copy.nextPlan === 'pro' || copy.nextPlan === 'studio' ? copy.nextPlan : null,
    });
    onClose();
    router.push(copy.nextPlan ? `/upgrade?plan=${copy.nextPlan}` : '/upgrade');
  };

  const handleHousekeeping = () => {
    trackPlanEvent('upgrade_prompt_dismissed', type);
    onClose();
    router.push(type === 'collaborators' ? '/settings/collaborators' : '/dashboard');
  };

  return (
    <div
      className={styles.overlay}
      onClick={event => {
        if (event.target === event.currentTarget) handleDismiss();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-modal-title"
        aria-describedby="upgrade-modal-description"
        tabIndex={-1}
      >
        <h2 id="upgrade-modal-title" className={styles.title}>
          {copy.title}
        </h2>
        <div id="upgrade-modal-description">
          <p className={styles.body}>{copy.usage}</p>
          {copy.benefit && <p className={`${styles.body} ${styles.benefit}`}>{copy.benefit}</p>}
          <p className={styles.hint}>{copy.housekeeping}</p>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleDismiss}
          >
            Not now
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleHousekeeping}
          >
            {type === 'collaborators' ? 'Manage collaborators' : 'Manage songs'}
          </button>
          {copy.nextPlan && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={handleSeePlans}
            >
              {`See ${getPlanDisplayName(copy.nextPlan)}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
