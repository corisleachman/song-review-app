'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNowStrict } from 'date-fns';
import styles from './SongHandoff.module.css';

export const HANDOFF_NEXT_STEP_MAX = 200;

export interface SongHandoffValue {
  withUserId: string | null;
  nextStep: string;
  updatedByUserId: string | null;
  updatedAt: string | null;
}

export interface HandoffMember {
  userId: string;
  displayName: string;
}

interface SongHandoffProps {
  songId: string;
  members: HandoffMember[];
  value: SongHandoffValue;
  onChange: (next: SongHandoffValue) => void;
  /**
   * "card" is the boxed version under the player (narrow screens), "panel"
   * heads the comments column (wide screens), "row" sits in the snapshot list.
   */
  variant?: 'card' | 'panel' | 'row';
  songTitle?: string;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function memberName(members: HandoffMember[], userId: string | null | undefined) {
  if (!userId) return null;
  return members.find(member => member.userId === userId)?.displayName ?? 'Former member';
}

export function describeHandoffUpdate(members: HandoffMember[], value: SongHandoffValue) {
  if (!value.updatedAt) return null;
  const who = memberName(members, value.updatedByUserId) ?? 'Someone';
  let when = '';
  try {
    when = formatDistanceToNowStrict(new Date(value.updatedAt), { addSuffix: true });
  } catch {
    when = '';
  }
  return when ? `Updated by ${who} ${when}` : `Updated by ${who}`;
}

export default function SongHandoff({ songId, members, value, onChange, variant = 'card', songTitle }: SongHandoffProps) {
  const [draft, setDraft] = useState(value.nextStep);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [error, setError] = useState<string | null>(null);
  const savedTimer = useRef<number | null>(null);
  const focused = useRef(false);
  // Saves run one at a time, in order, and only the newest one's response is
  // applied, so a slow earlier save can never overwrite a newer choice.
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const latestSave = useRef(0);

  // Keep the field in step with saved values unless someone is typing.
  useEffect(() => {
    if (!focused.current) setDraft(value.nextStep);
  }, [value.nextStep]);

  useEffect(() => () => {
    if (savedTimer.current) window.clearTimeout(savedTimer.current);
  }, []);

  function save(patch: { withUserId?: string | null; nextStep?: string }) {
    const previous = value;
    const seq = ++latestSave.current;
    // Optimistic: the change shows at once, and is rolled back if it fails.
    onChange({ ...value, ...patch });
    setSaveState('saving');
    setError(null);
    saveQueue.current = saveQueue.current.then(() => sendSave(patch, previous, seq));
    return saveQueue.current;
  }

  async function sendSave(
    patch: { withUserId?: string | null; nextStep?: string },
    previous: SongHandoffValue,
    seq: number
  ) {
    try {
      const response = await fetch(`/api/songs/${songId}/handoff`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const payload = await response.json().catch(() => null) as { handoff?: SongHandoffValue; error?: string } | null;
      if (!response.ok || !payload?.handoff) {
        throw new Error(payload?.error || 'Could not save. Please try again.');
      }
      if (seq !== latestSave.current) return;
      onChange(payload.handoff);
      setSaveState('saved');
      if (savedTimer.current) window.clearTimeout(savedTimer.current);
      savedTimer.current = window.setTimeout(() => setSaveState('idle'), 1600);
    } catch (saveError) {
      if (seq !== latestSave.current) return;
      onChange(previous);
      setDraft(previous.nextStep);
      setSaveState('error');
      setError(saveError instanceof Error ? saveError.message : 'Could not save. Please try again.');
    }
  }

  function commitDraft() {
    const cleaned = draft.replace(/\s+/g, ' ').trim();
    setDraft(cleaned);
    if (cleaned !== value.nextStep) void save({ nextStep: cleaned });
  }

  const selectedId = value.withUserId && members.some(member => member.userId === value.withUserId)
    ? value.withUserId
    : value.withUserId ? '__former__' : '';
  const updateLine = describeHandoffUpdate(members, value);

  const nextFieldProps = {
    value: draft,
    maxLength: HANDOFF_NEXT_STEP_MAX,
    placeholder: 'What happens next, in one sentence',
    'aria-label': `What happens next${songTitle ? ` for ${songTitle}` : ''}`,
    enterKeyHint: 'done' as const,
    onFocus: () => { focused.current = true; },
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(event.target.value),
    onBlur: () => { focused.current = false; commitDraft(); },
    // Enter saves (the next step is one line); Escape puts the saved text back.
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const field = event.currentTarget;
      if (event.key === 'Enter') {
        event.preventDefault();
        field.blur();
      }
      if (event.key === 'Escape') {
        setDraft(value.nextStep);
        focused.current = false;
        requestAnimationFrame(() => field.blur());
      }
    },
  };
  const labelSuffix = songTitle ? ` for ${songTitle}` : '';

  const statusText = saveState === 'saving'
    ? 'Saving…'
    : saveState === 'saved'
      ? 'Saved'
      : saveState === 'error'
        ? error
        : null;

  return (
    <div className={variant === 'card' ? styles.card : variant === 'panel' ? styles.panel : styles.row}>
      {variant !== 'row' && (
        <div className={styles.cardHeader}>
          <span className={styles.cardTitle}>Where it&apos;s at</span>
          <Link href="/snapshot" className={styles.cardLink}>All songs</Link>
          <span
            className={`${styles.status} ${saveState === 'error' ? styles.statusError : ''}`}
            role="status"
            aria-live="polite"
          >
            {statusText ?? updateLine ?? ''}
          </span>
        </div>
      )}

      <div className={styles.fields}>
        <label className={styles.withField}>
          <span className={styles.fieldLabel}>With</span>
          <select
            className={styles.select}
            value={selectedId}
            aria-label={`Who the song is with${labelSuffix}`}
            onChange={event => {
              const next = event.target.value;
              if (next === '__former__') return;
              void save({ withUserId: next || null });
            }}
          >
            <option value="">Nobody yet</option>
            {selectedId === '__former__' && <option value="__former__">Former member</option>}
            {members.map(member => (
              <option key={member.userId} value={member.userId}>{member.displayName}</option>
            ))}
          </select>
        </label>

        <label className={styles.nextField}>
          <span className={styles.fieldLabel}>Next</span>
          {variant === 'row' ? (
            <input {...nextFieldProps} className={styles.input} />
          ) : (
            // Song page: a few lines deep so the whole next step is readable.
            <textarea {...nextFieldProps} className={`${styles.input} ${styles.textarea}`} rows={3} />
          )}
        </label>
      </div>

      {variant === 'row' && (
        <span
          className={`${styles.rowStatus} ${saveState === 'error' ? styles.statusError : ''}`}
          role="status"
          aria-live="polite"
        >
          {statusText ?? updateLine ?? ''}
        </span>
      )}
    </div>
  );
}
