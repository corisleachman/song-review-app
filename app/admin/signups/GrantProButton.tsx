'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import directory from './signups.module.css';

// B06: owner-only button that gives a Free workspace six months of Pro.
export default function GrantProButton({
  accountId,
  recipientUserId,
  workspaceName,
}: {
  accountId: string;
  recipientUserId: string;
  workspaceName: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'confirm' | 'saving'>('idle');
  const [message, setMessage] = useState('');

  async function grant() {
    setState('saving');
    setMessage('');
    try {
      const response = await fetch('/api/admin/grants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, recipientUserId }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(typeof body.error === 'string' ? body.error : 'Could not grant Pro. Try again.');
        setState('idle');
        return;
      }
      setMessage(body.notified ? 'Pro granted. They have been emailed.' : 'Pro granted. The email did not send.');
      setState('idle');
      router.refresh();
    } catch {
      setMessage('Could not grant Pro. Try again.');
      setState('idle');
    }
  }

  return (
    <span className={directory.grant}>
      {state === 'idle' && (
        <button type="button" className={directory.grantBtn} onClick={() => setState('confirm')}>
          Grant 6 months Pro
        </button>
      )}
      {state !== 'idle' && (
        <>
          <span>Give {workspaceName} Pro for six months?</span>
          <button type="button" className={directory.grantBtn} onClick={grant} disabled={state === 'saving'}>
            {state === 'saving' ? 'Granting…' : 'Yes, grant Pro'}
          </button>
          <button type="button" className={directory.grantCancel} onClick={() => setState('idle')} disabled={state === 'saving'}>
            Cancel
          </button>
        </>
      )}
      {message && <span role="status">{message}</span>}
    </span>
  );
}
