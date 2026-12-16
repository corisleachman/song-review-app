'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import styles from './sync.module.css';

type Writer = { name: string; share: number | null; pro: string; ipi: string };
type Details = {
  artist?: string; bpm?: number; key?: string; genre?: string; mood?: string; vocals?: string; isrc?: string;
  release?: string; publishing?: string; master?: string; lyrics?: string; note?: string;
  explicit?: boolean; oneStop?: boolean; writers?: Writer[];
};
type FileLink = { downloadUrl: string; host?: string | null; streamUrl?: string; name?: string };
type Pack = {
  recipient: string;
  song: { title: string; artist: string | null; artworkUrl: string | null };
  details: Details;
  files: { mix: FileLink | null; fullWav: FileLink | null; instrumentalWav: FileLink | null };
  contact: { name: string | null; email: string | null };
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function clearanceText(pack: Pack) {
  const d = pack.details;
  const lines = [`${pack.song.title}${pack.song.artist ? ` - ${pack.song.artist}` : ''}`];
  const facts = [d.bpm ? `BPM ${d.bpm}` : '', d.key ?? '', d.genre ?? ''].filter(Boolean);
  if (facts.length) lines.push(facts.join(' · '));
  if (d.isrc) lines.push(`ISRC ${d.isrc}`);
  if (d.master) lines.push(`Master: ${d.master}`);
  if (d.publishing) lines.push(`Publishing: ${d.publishing}`);
  if (d.writers?.length) {
    lines.push(`Writers: ${d.writers.map(w => [w.name, w.share !== null ? `${w.share}%` : '', w.pro ? `(${w.pro})` : '', w.ipi ? `IPI ${w.ipi}` : ''].filter(Boolean).join(' ')).join('; ')}`);
  }
  if (typeof d.oneStop === 'boolean') lines.push(`One-stop: ${d.oneStop ? 'yes' : 'no'}`);
  if (pack.contact.email) lines.push(`Contact: ${[pack.contact.name, pack.contact.email].filter(Boolean).join(', ')}`);
  return lines.join('\n');
}

export default function SyncPackPublicPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? '';
  const [pack, setPack] = useState<Pack | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [copyNote, setCopyNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const playReported = useRef(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/public/sync/${encodeURIComponent(token)}`, { cache: 'no-store' });
        if (cancelled) return;
        if (res.status === 404) { setState('missing'); return; }
        if (!res.ok) { setState('error'); return; }
        setPack(await res.json());
        setState('ready');
      } catch {
        if (!cancelled) setState('error');
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  const onPlay = () => {
    setPlaying(true);
    if (!playReported.current) {
      playReported.current = true;
      void fetch(`/api/public/sync/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'play' }),
        keepalive: true,
      }).catch(() => {});
    }
  };

  const seek = (event: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    audio.currentTime = Math.min(duration, Math.max(0, ((event.clientX - rect.left) / rect.width) * duration));
  };

  const copyDetails = async () => {
    if (!pack) return;
    try {
      await navigator.clipboard.writeText(clearanceText(pack));
      setCopyNote('Copied');
    } catch {
      setCopyNote('Couldn\'t copy. Select the details and copy them by hand.');
    }
    setTimeout(() => setCopyNote(null), 2500);
  };

  if (state === 'loading') return <main className={styles.page}><p className={styles.center}>Loading…</p></main>;
  if (state !== 'ready' || !pack) {
    return (
      <main className={styles.page}>
        <div className={styles.offCard}>
          <div className={styles.eyebrow}>The Song Room</div>
          <h1 className={styles.offTitle}>{state === 'missing' ? 'Link not available' : 'Something went wrong'}</h1>
          <p className={styles.muted}>
            {state === 'missing'
              ? 'This sync pack has been switched off, or the link is wrong. Ask the person who sent it for a new one.'
              : 'Please try again in a moment.'}
          </p>
        </div>
      </main>
    );
  }

  const d = pack.details;
  const chips = [
    d.bpm ? ['BPM', String(d.bpm)] : null,
    d.key ? ['Key', d.key] : null,
    duration ? ['Length', formatTime(duration)] : null,
    d.vocals ? ['Vocals', d.vocals] : null,
    typeof d.explicit === 'boolean' ? ['Explicit', d.explicit ? 'Yes' : 'No'] : null,
  ].filter(Boolean) as Array<[string, string]>;
  const clearance = [
    d.master ? ['Master', d.master] : null,
    d.publishing ? ['Publishing', d.publishing] : null,
    d.isrc ? ['ISRC', d.isrc] : null,
    d.genre ? ['Genre', d.genre] : null,
    d.mood ? ['Mood', d.mood] : null,
    d.release ? ['Release', d.release] : null,
  ].filter(Boolean) as Array<[string, string]>;
  const progress = duration ? (position / duration) * 100 : 0;

  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <span className={styles.brand}>The Song Room</span>
        <span className={styles.forWho}>Sync pack · for {pack.recipient}</span>
      </div>

      <section className={styles.hero}>
        <div className={styles.art}>
          {pack.song.artworkUrl ? <img src={pack.song.artworkUrl} alt="" /> : <span>{pack.song.title}</span>}
        </div>
        <div className={styles.heroText}>
          <div className={styles.eyebrow}>Sync pack</div>
          <h1 className={styles.title}>{pack.song.title}</h1>
          {pack.song.artist && <div className={styles.artist}>{pack.song.artist}</div>}
          {(d.oneStop || chips.length > 0) && (
            <div className={styles.chips}>
              {d.oneStop && <span className={`${styles.chip} ${styles.oneStop}`}>✓ One-stop</span>}
              {chips.map(([label, value]) => <span key={label} className={styles.chip}><em>{label}</em>{value}</span>)}
            </div>
          )}
        </div>
      </section>

      {pack.files.mix?.streamUrl && (
        <div className={styles.player}>
          <button type="button" className={styles.play} onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
            {playing
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l14 8-14 8z" /></svg>}
          </button>
          <div className={styles.bar} onClick={seek} role="presentation">
            <div className={styles.barFill} style={{ width: `${progress}%` }} />
          </div>
          <div className={styles.time}>{formatTime(position)} / {formatTime(duration)}</div>
          <audio
            ref={audioRef}
            src={pack.files.mix.streamUrl}
            preload="metadata"
            onPlay={onPlay}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={e => setPosition(e.currentTarget.currentTime)}
            onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
          />
        </div>
      )}

      <div className={styles.body}>
        <div className={styles.col}>
          <section className={styles.block}>
            <h2 className={styles.blockTitle}>Downloads</h2>
            {pack.files.fullWav && (
              <a className={styles.dl} href={pack.files.fullWav.downloadUrl} target="_blank" rel="noopener noreferrer">
                <span className={styles.dlIcon}>WAV</span>
                <span className={styles.dlText}><strong>Full mix WAV</strong><span>Opens in {pack.files.fullWav.host}</span></span>
                <span className={styles.dlBtn}>Download ↗</span>
              </a>
            )}
            {pack.files.instrumentalWav && (
              <a className={styles.dl} href={pack.files.instrumentalWav.downloadUrl} target="_blank" rel="noopener noreferrer">
                <span className={styles.dlIcon}>WAV</span>
                <span className={styles.dlText}><strong>Instrumental WAV</strong><span>Opens in {pack.files.instrumentalWav.host}</span></span>
                <span className={styles.dlBtn}>Download ↗</span>
              </a>
            )}
            {pack.files.mix && (
              <a className={styles.dl} href={pack.files.mix.downloadUrl}>
                <span className={styles.dlIcon}>MIX</span>
                <span className={styles.dlText}><strong>Full mix</strong><span>The latest version</span></span>
                <span className={`${styles.dlBtn} ${styles.dlBtnQuiet}`}>Download</span>
              </a>
            )}
            {!pack.files.fullWav && !pack.files.instrumentalWav && !pack.files.mix && (
              <p className={styles.muted}>No files have been added yet.</p>
            )}
          </section>

          {d.note && (
            <section className={styles.block}>
              <h2 className={styles.blockTitle}>Note from the artist</h2>
              <p className={styles.note}>{d.note}</p>
            </section>
          )}

          {d.lyrics && (
            <section className={styles.block}>
              <h2 className={styles.blockTitle}>
                Lyrics
                <button type="button" className={styles.smallBtn} onClick={() => setLyricsOpen(open => !open)}>
                  {lyricsOpen ? 'Show less' : 'Show all'}
                </button>
              </h2>
              <p className={`${styles.lyrics} ${lyricsOpen ? styles.lyricsOpen : ''}`}>{d.lyrics}</p>
            </section>
          )}
        </div>

        <div className={styles.col}>
          {(clearance.length > 0 || (d.writers?.length ?? 0) > 0) && (
            <section className={styles.block}>
              <h2 className={styles.blockTitle}>
                Clearance
                <button type="button" className={styles.smallBtn} onClick={() => void copyDetails()}>{copyNote ?? 'Copy details'}</button>
              </h2>
              {clearance.length > 0 && (
                <dl className={styles.kv}>
                  {clearance.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              )}
              {d.writers && d.writers.length > 0 && (
                <table className={styles.splits}>
                  <thead><tr><th>Writer</th><th>Share</th><th>PRO</th><th>IPI</th></tr></thead>
                  <tbody>
                    {d.writers.map((w, i) => (
                      <tr key={i}><td>{w.name}</td><td>{w.share !== null ? `${w.share}%` : ''}</td><td>{w.pro}</td><td className={styles.ipi}>{w.ipi}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          )}

          {pack.contact.email && (
            <section className={styles.block}>
              <h2 className={styles.blockTitle}>Contact</h2>
              {pack.contact.name && <div className={styles.contactName}>{pack.contact.name}</div>}
              {d.oneStop && <div className={styles.muted}>One-stop contact for master and publishing</div>}
              <a className={styles.contactEmail} href={`mailto:${pack.contact.email}?subject=${encodeURIComponent(`Sync: ${pack.song.title}`)}`}>
                {pack.contact.email}
              </a>
            </section>
          )}
        </div>
      </div>

      <footer className={styles.foot}>Shared privately through The Song Room. Please don&apos;t repost.</footer>
    </main>
  );
}
