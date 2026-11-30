'use client';

// Shown while a song opens: first by the route's loading.tsx, then by the page
// itself until the version payload arrives. Both render this same layout, so
// opening a song reads as one load that fills in, instead of two full-screen
// logo animations back to back (B02). When the person came from the dashboard,
// the song's title and artwork are shown straight away.

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import BetaBanner from '@/components/BetaBanner';
import { readSongPreview, type SongPreview } from '@/lib/songPreview';
import styles from './version.module.css';
import sk from './versionSkeleton.module.css';

export default function VersionPageSkeleton() {
  const params = useParams<{ id?: string }>();
  const songId = typeof params?.id === 'string' ? params.id : null;
  const [preview, setPreview] = useState<SongPreview | null>(null);

  useEffect(() => {
    setPreview(readSongPreview(songId));
  }, [songId]);

  return (
    <div className={styles.page} aria-busy="true" data-testid="version-page-skeleton">
      <BetaBanner />
      <div className={styles.reviewWorkspace}>
        <div
          className={styles.hero}
          style={preview?.imageUrl ? { backgroundImage: `url(${preview.imageUrl})` } : undefined}
        >
          <div className={styles.heroOverlay}>
            <div className={styles.heroNav}>
              <Link href="/dashboard" className={styles.songsBtn}>← Songs</Link>
            </div>
            <div className={styles.heroContent}>
              <div className={styles.heroLeft}>
                <div className={styles.heroMeta}>
                  <span className={`${sk.block} ${sk.badge}`} />
                </div>
                {preview?.title ? (
                  <h1 className={styles.heroTitle}>{preview.title}</h1>
                ) : (
                  <span className={`${sk.block} ${sk.title}`} />
                )}
                <span className={`${sk.block} ${sk.line}`} />
                <div className={styles.heroControls}>
                  <span className={`${sk.block} ${sk.play}`} />
                  <span className={`${sk.block} ${sk.time}`} />
                </div>
              </div>
              <div className={styles.heroArtwork}>
                {preview?.imageUrl ? (
                  <img src={preview.imageUrl} alt="" className={styles.heroArtworkImg} />
                ) : (
                  <div className={`${styles.heroArtworkPlaceholder} ${sk.pulse}`} />
                )}
              </div>
              <div className={styles.heroWaveform}>
                <span className={`${sk.block} ${sk.wave}`} />
              </div>
            </div>
          </div>
        </div>
        <aside className={`${styles.commentsSurface} ${sk.comments}`} aria-hidden="true">
          <span className={`${sk.block} ${sk.commentsHeading}`} />
          <span className={`${sk.block} ${sk.commentLine}`} />
          <span className={`${sk.block} ${sk.commentLineShort}`} />
          <span className={`${sk.block} ${sk.commentLine}`} />
        </aside>
      </div>
      <span className={sk.srOnly} role="status">Loading song…</span>
    </div>
  );
}
