'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SongHandoff, { type HandoffMember, type SongHandoffValue } from '@/components/SongHandoff';
import { getSongStatusLabel, isSongStatus } from '@/lib/songWorkflow';
import styles from './snapshot.module.css';

type SnapshotSong = SongHandoffValue & {
  id: string;
  title: string;
  status: string | null;
  createdAt: string | null;
};

type SnapshotPayload = {
  workspaceName?: string;
  currentUserId?: string;
  members?: HandoffMember[];
  songs?: SnapshotSong[];
  error?: string;
};

type SortKey = 'recent_update' | 'title' | 'newest';

const NOBODY = '__nobody__';

export default function SnapshotPage() {
  const [songs, setSongs] = useState<SnapshotSong[]>([]);
  const [members, setMembers] = useState<HandoffMember[]>([]);
  const [workspaceName, setWorkspaceName] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('recent_update');
  const [query, setQuery] = useState('');
  // Row order is worked out when the list loads or the sort changes, not on
  // every edit, so a row does not jump away while someone is updating it.
  const [order, setOrder] = useState<string[]>([]);
  const [loadCount, setLoadCount] = useState(0);
  // Rows edited since the filter last changed stay visible, so a song does not
  // vanish mid-save (and a failed save can still show its error).
  const [editedIds, setEditedIds] = useState<Set<string>>(new Set());

  useEffect(() => { setEditedIds(new Set()); }, [filter, query]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/workspace/snapshot', { cache: 'no-store' });
      const payload = await response.json().catch(() => null) as SnapshotPayload | null;
      if (!response.ok || !payload || !Array.isArray(payload.songs)) {
        throw new Error(payload?.error || 'Could not load the snapshot.');
      }
      setSongs(payload.songs);
      setMembers(Array.isArray(payload.members) ? payload.members : []);
      setWorkspaceName(payload.workspaceName ?? '');
      setCurrentUserId(payload.currentUserId ?? null);
      setLoadCount(count => count + 1);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load the snapshot.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const counts = useMemo(() => {
    const byMember = new Map<string, number>();
    let nobody = 0;
    for (const song of songs) {
      if (song.withUserId) byMember.set(song.withUserId, (byMember.get(song.withUserId) ?? 0) + 1);
      else nobody += 1;
    }
    return { byMember, nobody };
  }, [songs]);

  useEffect(() => {
    const sorted = [...songs];
    if (sort === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === 'recent_update') {
      // Most recently updated first; songs never updated keep newest-first order.
      sorted.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    }
    setOrder(sorted.map(song => song.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, loadCount]);

  const visibleSongs = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const byId = new Map(songs.map(song => [song.id, song]));
    const ordered = order.map(id => byId.get(id)).filter((song): song is SnapshotSong => Boolean(song));
    return ordered.filter(song => {
      if (editedIds.has(song.id)) return true;
      if (filter === NOBODY && song.withUserId) return false;
      if (filter !== 'all' && filter !== NOBODY && song.withUserId !== filter) return false;
      if (needle && !song.title.toLowerCase().includes(needle) && !song.nextStep.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [songs, order, filter, query, editedIds]);

  function updateSong(songId: string, next: SongHandoffValue) {
    setEditedIds(prev => (prev.has(songId) ? prev : new Set(prev).add(songId)));
    setSongs(prev => prev.map(song => (song.id === songId ? { ...song, ...next } : song)));
  }

  // The signed-in person first, then everyone else as the workspace lists them.
  const orderedMembers = useMemo(() => {
    if (!currentUserId) return members;
    const me = members.find(member => member.userId === currentUserId);
    return me ? [me, ...members.filter(member => member.userId !== currentUserId)] : members;
  }, [members, currentUserId]);

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>Snapshot</h1>
          <p className={styles.subtitle}>
            {workspaceName ? `Where every ${workspaceName} song is at.` : 'Where every song is at.'}
            {' '}Change who it&apos;s with or what&apos;s next right here.
          </p>
        </div>
      </header>

      {loading ? (
        <div className={styles.empty}>Loading…</div>
      ) : error ? (
        <div className={styles.empty}>
          <p>{error}</p>
          <button type="button" className={styles.retry} onClick={() => void load()}>Try again</button>
        </div>
      ) : songs.length === 0 ? (
        <div className={styles.empty}>
          No songs yet. <Link href="/upload" className={styles.inlineLink}>Upload your first song</Link> and it will show up here.
        </div>
      ) : (
        <>
          <div className={styles.toolbar}>
            <div className={styles.chips} role="group" aria-label="Filter by who the song is with">
              <button
                type="button"
                className={`${styles.chip} ${filter === 'all' ? styles.chipOn : ''}`}
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
              >
                All <span className={styles.chipCount}>{songs.length}</span>
              </button>
              {orderedMembers.map(member => (
                <button
                  key={member.userId}
                  type="button"
                  className={`${styles.chip} ${filter === member.userId ? styles.chipOn : ''}`}
                  aria-pressed={filter === member.userId}
                  onClick={() => setFilter(member.userId)}
                >
                  {member.userId === currentUserId ? `With me` : `With ${member.displayName}`}
                  <span className={styles.chipCount}>{counts.byMember.get(member.userId) ?? 0}</span>
                </button>
              ))}
              <button
                type="button"
                className={`${styles.chip} ${filter === NOBODY ? styles.chipOn : ''}`}
                aria-pressed={filter === NOBODY}
                onClick={() => setFilter(NOBODY)}
              >
                Nobody yet <span className={styles.chipCount}>{counts.nobody}</span>
              </button>
            </div>

            <div className={styles.controls}>
              <input
                className={styles.search}
                type="search"
                placeholder="Search songs or next steps"
                value={query}
                onChange={event => setQuery(event.target.value)}
                aria-label="Search songs or next steps"
              />
              <select
                className={styles.sort}
                value={sort}
                onChange={event => setSort(event.target.value as SortKey)}
                aria-label="Sort songs"
              >
                <option value="recent_update">Recently updated</option>
                <option value="title">A to Z</option>
                <option value="newest">Newest songs</option>
              </select>
            </div>
          </div>

          {visibleSongs.length === 0 ? (
            <div className={styles.empty}>No songs match.</div>
          ) : (
            <ul className={styles.list}>
              {visibleSongs.map(song => (
                <li key={song.id} className={styles.row}>
                  <div className={styles.songCell}>
                    <Link href={`/songs/${song.id}`} className={styles.songLink}>{song.title}</Link>
                    {isSongStatus(song.status) && (
                      <span className={styles.songStatus}>{getSongStatusLabel(song.status)}</span>
                    )}
                  </div>
                  <div className={styles.handoffCell}>
                    <SongHandoff
                      variant="row"
                      songId={song.id}
                      songTitle={song.title}
                      members={members}
                      value={song}
                      onChange={next => updateSong(song.id, next)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
