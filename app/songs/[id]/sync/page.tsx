'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import styles from './syncPack.module.css';

type Writer = { name: string; share: string; pro: string; ipi: string };
type Details = {
  artist: string; bpm: string; key: string; genre: string; mood: string; vocals: string; isrc: string;
  release: string; publishing: string; master: string; lyrics: string; note: string;
  explicit: boolean; oneStop: boolean; writers: Writer[];
};
type LinkRow = { id: string; label: string; token: string; enabled: boolean; views: number; plays: number; downloads: number };
type Activity = { label: string; event: string; slot: string | null; at: string };
type Payload = {
  song: { id: string; title: string | null };
  pack: { enabled: boolean; details: Record<string, unknown>; fullWavUrl: string; instrumentalWavUrl: string } | null;
  mix: { versionId: string; name: string } | null;
  links: LinkRow[];
  activity: Activity[];
  contact: { name: string | null; email: string | null };
  createdLink?: { id: string; token: string };
  error?: string;
};

const EMPTY_WRITER: Writer = { name: '', share: '', pro: '', ipi: '' };

function str(value: unknown) {
  return typeof value === 'string' ? value : typeof value === 'number' ? String(value) : '';
}

function toDetails(raw: Record<string, unknown> | undefined): Details {
  const d = raw ?? {};
  const writers = Array.isArray(d.writers)
    ? (d.writers as Array<Record<string, unknown>>).map(w => ({ name: str(w.name), share: str(w.share), pro: str(w.pro), ipi: str(w.ipi) }))
    : [];
  return {
    artist: str(d.artist), bpm: str(d.bpm), key: str(d.key), genre: str(d.genre), mood: str(d.mood),
    vocals: str(d.vocals), isrc: str(d.isrc), release: str(d.release), publishing: str(d.publishing),
    master: str(d.master), lyrics: str(d.lyrics), note: str(d.note),
    explicit: d.explicit === true, oneStop: d.oneStop === true,
    writers: writers.length ? writers : [{ ...EMPTY_WRITER }],
  };
}

const SLOT_NAMES: Record<string, string> = { mix: 'Full mix', full_wav: 'Full mix WAV', instrumental_wav: 'Instrumental WAV' };

function describeActivity(item: Activity) {
  if (item.event === 'play') return `${item.label} played the full mix`;
  return `${item.label} downloaded ${SLOT_NAMES[item.slot ?? ''] ?? 'a file'}`;
}

function relativeTime(iso: string) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export default function SyncPackPage() {
  const params = useParams<{ id: string }>();
  const songId = params?.id ?? '';
  const [data, setData] = useState<Payload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [details, setDetails] = useState<Details>(toDetails(undefined));
  const [fullWavUrl, setFullWavUrl] = useState('');
  const [instrumentalWavUrl, setInstrumentalWavUrl] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const applyPayload = useCallback((payload: Payload, resetForm: boolean) => {
    setData(payload);
    if (resetForm) {
      setDetails(toDetails(payload.pack?.details));
      setFullWavUrl(payload.pack?.fullWavUrl ?? '');
      setInstrumentalWavUrl(payload.pack?.instrumentalWavUrl ?? '');
      setDirty(false);
    }
  }, []);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await fetch(`/api/songs/${songId}/sync-pack`, { cache: 'no-store' });
      const json = await res.json().catch(() => ({})) as Payload;
      if (!res.ok) { setLoadError(json.error ?? 'Could not load the sync pack.'); return; }
      applyPayload(json, true);
    } catch {
      setLoadError('Could not load the sync pack.');
    }
  }, [songId, applyPayload]);

  useEffect(() => { if (songId) void load(); }, [songId, load]);

  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const linkUrl = (token: string) => `${origin}/sync/${token}`;

  const update = <K extends keyof Details>(key: K, value: Details[K]) => {
    setDetails(prev => ({ ...prev, [key]: value }));
    setDirty(true);
    setNotice(null);
    setSaveError(null);
  };

  const updateWriter = (index: number, key: keyof Writer, value: string) => {
    setDetails(prev => ({ ...prev, writers: prev.writers.map((w, i) => i === index ? { ...w, [key]: value } : w) }));
    setDirty(true);
    setNotice(null);
  };

  const shareTotal = useMemo(() => details.writers.reduce((sum, w) => sum + (Number(w.share) || 0), 0), [details.writers]);
  const sharesFilled = details.writers.filter(w => w.name.trim()).every(w => w.share.trim() !== '');

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/songs/${songId}/sync-pack`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          details: {
            ...details,
            bpm: details.bpm.trim() || null,
            writers: details.writers.map(w => ({ ...w, share: w.share.trim() === '' ? null : w.share })),
          },
          fullWavUrl,
          instrumentalWavUrl,
        }),
      });
      const json = await res.json().catch(() => ({})) as Payload;
      if (!res.ok) { setSaveError(json.error ?? 'Could not save.'); return; }
      applyPayload(json, true);
      setNotice('Saved.');
    } catch {
      setSaveError('Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const togglePack = async () => {
    if (!data) return;
    setToggling(true);
    try {
      const res = await fetch(`/api/songs/${songId}/sync-pack`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !(data.pack?.enabled ?? false) }),
      });
      const json = await res.json().catch(() => ({})) as Payload;
      if (res.ok) applyPayload(json, false);
      else setSaveError(json.error ?? 'Could not switch the sync pack.');
    } finally {
      setToggling(false);
    }
  };

  const createLink = async () => {
    const label = newLabel.trim();
    if (!label) { setLinkError('Who is this link for?'); return; }
    setLinkBusy(true);
    setLinkError(null);
    try {
      const res = await fetch(`/api/songs/${songId}/sync-pack/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label }),
      });
      const json = await res.json().catch(() => ({})) as Payload;
      if (!res.ok) { setLinkError(json.error ?? 'Could not create the link.'); return; }
      applyPayload(json, false);
      setNewLabel('');
      if (json.createdLink) void copy(json.createdLink.id, json.createdLink.token);
    } catch {
      setLinkError('Could not create the link.');
    } finally {
      setLinkBusy(false);
    }
  };

  const toggleLink = async (link: LinkRow) => {
    setLinkBusy(true);
    setLinkError(null);
    try {
      const res = await fetch(`/api/songs/${songId}/sync-pack/links/${link.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !link.enabled }),
      });
      const json = await res.json().catch(() => ({})) as Payload;
      if (!res.ok) { setLinkError(json.error ?? 'Could not update the link.'); return; }
      applyPayload(json, false);
    } finally {
      setLinkBusy(false);
    }
  };

  const copy = async (id: string, token: string) => {
    try {
      await navigator.clipboard.writeText(linkUrl(token));
      setCopiedId(id);
      setTimeout(() => setCopiedId(current => current === id ? null : current), 2000);
    } catch {
      setLinkError(`Couldn't copy automatically. The link is ${linkUrl(token)}`);
    }
  };

  if (loadError) {
    return (
      <div className={styles.wrap}>
        <p className={styles.error}>{loadError}</p>
        <button type="button" className={styles.secondary} onClick={() => void load()}>Try again</button>
      </div>
    );
  }
  if (!data) return <div className={styles.wrap}><p className={styles.muted}>Loading…</p></div>;

  const enabled = data.pack?.enabled ?? false;
  const totals = data.links.reduce((acc, l) => ({ views: acc.views + l.views, plays: acc.plays + l.plays, downloads: acc.downloads + l.downloads }), { views: 0, plays: 0, downloads: 0 });

  return (
    <div className={styles.wrap}>
      <Link href={`/songs/${songId}`} className={styles.back}>← Back to song</Link>
      <header className={styles.head}>
        <div>
          <div className={styles.eyebrow}>Sync pack</div>
          <h1 className={styles.title}>{data.song.title || 'Untitled'}</h1>
          <p className={styles.subtitle}>
            A private page for music supervisors to play the track, download the files and see what they need to clear it.
            It&apos;s separate from the public listen link and works even when the song isn&apos;t public.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={enabled ? 'Turn sync pack off' : 'Turn sync pack on'}
          className={`${styles.switch} ${enabled ? styles.switchOn : ''}`}
          onClick={() => void togglePack()}
          disabled={toggling}
        >
          <span className={styles.switchThumb} />
          <span className={styles.switchLabel}>{enabled ? 'On' : 'Off'}</span>
        </button>
      </header>
      {!enabled && (
        <p className={styles.offNote}>The sync pack is off. Every link shows &ldquo;not available&rdquo; until you turn it on.</p>
      )}

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Links</h2>
        <p className={styles.muted}>Give each person their own link, so you can see who played and downloaded.</p>
        {data.links.length > 0 && (
          <ul className={styles.links}>
            {data.links.map(link => (
              <li key={link.id} className={`${styles.link} ${link.enabled ? '' : styles.linkOff}`}>
                <div className={styles.linkMain}>
                  <div className={styles.linkLabel}>{link.label}</div>
                  <div className={styles.linkStats}>
                    {link.views} views · {link.plays} plays · {link.downloads} downloads{link.enabled ? '' : ' · off'}
                  </div>
                </div>
                <div className={styles.linkActions}>
                  <button type="button" className={styles.secondary} onClick={() => void copy(link.id, link.token)} disabled={!link.enabled}>
                    {copiedId === link.id ? '✓ Copied' : 'Copy link'}
                  </button>
                  <button type="button" className={styles.ghost} onClick={() => void toggleLink(link)} disabled={linkBusy}>
                    {link.enabled ? 'Turn off' : 'Turn on'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <form className={styles.inline} onSubmit={e => { e.preventDefault(); void createLink(); }}>
          <input
            className={styles.input}
            value={newLabel}
            onChange={e => { setNewLabel(e.target.value); setLinkError(null); }}
            placeholder="Who is this for? e.g. Sarah at Mophonics"
            maxLength={80}
            aria-label="New link name"
          />
          <button type="submit" className={styles.primary} disabled={linkBusy}>New link</button>
        </form>
        {linkError && <p className={styles.error}>{linkError}</p>}
      </section>

      {data.links.length > 0 && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Activity</h2>
          <div className={styles.stats}>
            <div className={styles.stat}><span className={styles.statN}>{totals.views}</span><span className={styles.statL}>Views</span></div>
            <div className={styles.stat}><span className={styles.statN}>{totals.plays}</span><span className={styles.statL}>Plays</span></div>
            <div className={styles.stat}><span className={styles.statN}>{totals.downloads}</span><span className={styles.statL}>Downloads</span></div>
          </div>
          {data.activity.length === 0
            ? <p className={styles.muted}>No plays or downloads yet.</p>
            : (
              <ul className={styles.activity}>
                {data.activity.map((item, i) => (
                  <li key={`${item.at}-${i}`}><span>{describeActivity(item)}</span><span className={styles.when}>{relativeTime(item.at)}</span></li>
                ))}
              </ul>
            )}
          <p className={styles.hint}>Repeat views, plays and downloads by the same link within 10 minutes count once.</p>
        </section>
      )}

      {/* Locked while saving so edits made mid-request aren't overwritten by the saved snapshot. */}
      <fieldset className={styles.formGroup} disabled={saving}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Files</h2>
        <div className={styles.slot}>
          <div>
            <div className={styles.slotName}>Full mix</div>
            <div className={styles.muted}>
              {data.mix ? `Uses the latest version (${data.mix.name}) automatically. It's also what plays on the page.` : 'Upload a version of this song first.'}
            </div>
          </div>
        </div>
        <label className={styles.field}>
          <span>Full mix WAV link</span>
          <input className={styles.input} value={fullWavUrl} onChange={e => { setFullWavUrl(e.target.value); setDirty(true); setNotice(null); }} placeholder="Paste a Dropbox, Google Drive or WeTransfer link" />
        </label>
        <label className={styles.field}>
          <span>Instrumental WAV link</span>
          <input className={styles.input} value={instrumentalWavUrl} onChange={e => { setInstrumentalWavUrl(e.target.value); setDirty(true); setNotice(null); }} placeholder="Paste a Dropbox, Google Drive or WeTransfer link" />
        </label>
        <p className={styles.hint}>Set each link so anyone with it can view. Song Room counts the clicks, but the file stays where it is. Uploading WAVs straight to Song Room is coming for Pro.</p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Track details</h2>
        <div className={styles.grid3}>
          <label className={styles.field}><span>Artist</span><input className={styles.input} value={details.artist} onChange={e => update('artist', e.target.value)} maxLength={120} /></label>
          <label className={styles.field}><span>BPM</span><input className={styles.input} value={details.bpm} onChange={e => update('bpm', e.target.value)} inputMode="decimal" /></label>
          <label className={styles.field}><span>Key</span><input className={styles.input} value={details.key} onChange={e => update('key', e.target.value)} maxLength={40} placeholder="e.g. D minor" /></label>
          <label className={styles.field}><span>Genre</span><input className={styles.input} value={details.genre} onChange={e => update('genre', e.target.value)} maxLength={80} /></label>
          <label className={styles.field}><span>Mood</span><input className={styles.input} value={details.mood} onChange={e => update('mood', e.target.value)} maxLength={160} /></label>
          <label className={styles.field}><span>Vocals</span><input className={styles.input} value={details.vocals} onChange={e => update('vocals', e.target.value)} maxLength={40} placeholder="e.g. Male vocal" /></label>
          <label className={styles.field}><span>ISRC</span><input className={styles.input} value={details.isrc} onChange={e => update('isrc', e.target.value)} maxLength={20} /></label>
          <label className={styles.field}><span>Release</span><input className={styles.input} value={details.release} onChange={e => update('release', e.target.value)} maxLength={80} placeholder="e.g. Unreleased" /></label>
          <label className={styles.field}>
            <span>Explicit</span>
            <select className={styles.input} value={details.explicit ? 'yes' : 'no'} onChange={e => update('explicit', e.target.value === 'yes')}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>
        </div>

        <div className={styles.field}>
          <span>Writers and splits</span>
          <div className={styles.writers}>
            <div className={`${styles.writer} ${styles.writerHead}`}><span>Writer</span><span>Share %</span><span>PRO</span><span>IPI / CAE</span><span /></div>
            {details.writers.map((w, i) => (
              <div key={i} className={styles.writer}>
                <input className={styles.input} value={w.name} onChange={e => updateWriter(i, 'name', e.target.value)} aria-label={`Writer ${i + 1} name`} maxLength={120} />
                <input className={styles.input} value={w.share} onChange={e => updateWriter(i, 'share', e.target.value)} aria-label={`Writer ${i + 1} share`} inputMode="decimal" />
                <input className={styles.input} value={w.pro} onChange={e => updateWriter(i, 'pro', e.target.value)} aria-label={`Writer ${i + 1} PRO`} maxLength={40} placeholder="e.g. PRS" />
                <input className={styles.input} value={w.ipi} onChange={e => updateWriter(i, 'ipi', e.target.value)} aria-label={`Writer ${i + 1} IPI`} maxLength={20} />
                <button type="button" className={styles.ghost} aria-label={`Remove writer ${i + 1}`} onClick={() => { setDetails(prev => ({ ...prev, writers: prev.writers.length > 1 ? prev.writers.filter((_, j) => j !== i) : [{ ...EMPTY_WRITER }] })); setDirty(true); }}>✕</button>
              </div>
            ))}
          </div>
          <div className={styles.writerFoot}>
            <button type="button" className={styles.ghost} onClick={() => { setDetails(prev => ({ ...prev, writers: [...prev.writers, { ...EMPTY_WRITER }] })); setDirty(true); }} disabled={details.writers.length >= 12}>+ Add writer</button>
            {sharesFilled && details.writers.some(w => w.name.trim()) && (
              <span className={Math.abs(shareTotal - 100) < 0.01 ? styles.ok : styles.bad}>
                Total {Math.round(shareTotal * 100) / 100}%{Math.abs(shareTotal - 100) < 0.01 ? ' ✓' : ' · needs to be 100%'}
              </span>
            )}
          </div>
        </div>

        <div className={styles.grid2}>
          <label className={styles.field}><span>Publishing</span><input className={styles.input} value={details.publishing} onChange={e => update('publishing', e.target.value)} maxLength={200} placeholder="e.g. Self-published (100%)" /></label>
          <label className={styles.field}><span>Master owner</span><input className={styles.input} value={details.master} onChange={e => update('master', e.target.value)} maxLength={200} /></label>
        </div>

        <label className={styles.check}>
          <input type="checkbox" checked={details.oneStop} onChange={e => update('oneStop', e.target.checked)} />
          <span><strong>One-stop.</strong> You can clear both the master and the publishing in one deal.</span>
        </label>

        <label className={styles.field}><span>Lyrics (optional)</span><textarea className={styles.textarea} value={details.lyrics} onChange={e => update('lyrics', e.target.value)} maxLength={8000} rows={5} /></label>
        <label className={styles.field}><span>Note to supervisors (optional)</span><textarea className={styles.textarea} value={details.note} onChange={e => update('note', e.target.value)} maxLength={1000} rows={2} /></label>
      </section>

      </fieldset>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Contact</h2>
        <p className={styles.muted}>
          {data.contact.email
            ? <>Supervisors will see <strong>{data.contact.name ? `${data.contact.name}, ` : ''}{data.contact.email}</strong>.</>
            : 'No contact email yet.'}
          {' '}This is the same for every sync pack. <Link href="/settings/workspace" className={styles.inlineLink}>Change it in workspace settings</Link>.
        </p>
      </section>

      <div className={styles.saveBar}>
        {saveError && <span className={styles.error}>{saveError}</span>}
        {notice && !dirty && <span className={styles.ok}>{notice}</span>}
        {dirty && !saveError && <span className={styles.muted}>Unsaved changes</span>}
        <button type="button" className={styles.primary} onClick={() => void save()} disabled={saving || !dirty}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}
