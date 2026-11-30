'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import directory from './signups.module.css';

// B06: owner-only button that gives a Free workspace six months of Pro.
// With `resend`, it retries the thank-you email for an existing grant: the
// route returns that grant unchanged and never creates or extends one.
export default function GrantProButton({
  accountId,
  recipientUserId,
  workspaceName,
  resend = false,
}: {
  accountId: string;
  recipientUserId: string;
  workspaceName: string;
  resend?: boolean;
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
      if (resend) {
        setMessage(body.notified ? 'Email sent.' : 'The email still did not send. Try again later.');
      } else {
        setMessage(body.notified ? 'Pro granted. They have been emailed.' : 'Pro granted. The email did not send; you can resend it.');
      }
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
        <button type="button" className={directory.grantBtn} onClick={() => (resend ? grant() : setState('confirm'))}>
          {resend ? 'Resend email' : 'Grant 6 months Pro'}
        </button>
      )}
      {state === 'saving' && resend && <span>Sending…</span>}
      {state !== 'idle' && !resend && (
        <>
          <span className={directory.grantQuestion}>Give {workspaceName} six months of Pro?</span>
          <button type="button" className={directory.grantBtn} onClick={grant} disabled={state === 'saving'}>
            {state === 'saving' ? 'Granting…' : 'Yes, grant'}
          </button>
          <button type="button" className={directory.grantCancel} onClick={() => setState('idle')} disabled={state === 'saving'}>
            Cancel
          </button>
        </>
      )}
      {message && <span role="status" className={directory.grantStatus}>{message}</span>}
    </span>
  );
}
