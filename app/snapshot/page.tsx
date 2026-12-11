'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Link from 'next/link';
import SongHandoff, { type HandoffMember, type SongHandoffValue } from '@/components/SongHandoff';
import { getSongStatusLabel, isSongStatus } from '@/lib/songWorkflow';
import styles from './snapshot.module.css';

type SnapshotSong = SongHandoffValue & {
  id: string;
  title: string;
  status: string | null;
  createdAt: string | null;
  priorityRank: number | null;
};

type SnapshotPayload = {
  workspaceName?: string;
  currentUserId?: string;
  members?: HandoffMember[];
  songs?: SnapshotSong[];
  error?: string;
};

type SortKey = 'priority' | 'recent_update' | 'title' | 'newest';

type DragState = {
  songId: string;
  pointerId: number;
  startOrder: string[];
  lastY: number;
};

// Songs nobody has placed yet sit under the placed ones, newest first.
function comparePriority(a: SnapshotSong, b: SnapshotSong) {
  if (a.priorityRank !== null && b.priorityRank !== null) return a.priorityRank - b.priorityRank;
  if (a.priorityRank !== null) return -1;
  if (b.priorityRank !== null) return 1;
  return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
}

function sameOrder(a: string[], b: string[]) {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

const AUTO_SCROLL_EDGE = 72;

const NOBODY = '__nobody__';

export default function SnapshotPage() {
  const [songs, setSongs] = useState<SnapshotSong[]>([]);
  const [members, setMembers] = useState<HandoffMember[]>([]);
  const [workspaceName, setWorkspaceName] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('priority');
  const [query, setQuery] = useState('');
  // Row order is worked out when the list loads or the sort changes, not on
  // every edit, so a row does not jump away while someone is updating it.
  const [order, setOrder] = useState<string[]>([]);
  const [loadCount, setLoadCount] = useState(0);
  // Rows edited since the filter last changed stay visible, so a song does not
  // vanish mid-save (and a failed save can still show its error).
  const [editedIds, setEditedIds] = useState<Set<string>>(new Set());

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const orderRef = useRef<string[]>([]);
  const rowRefs = useRef(new Map<string, HTMLLIElement>());
  const dragRef = useRef<DragState | null>(null);
  const scrollFrame = useRef<number | null>(null);
  // Order saves run one at a time; only the newest result is applied.
  const orderSaveQueue = useRef<Promise<void>>(Promise.resolve());
  const orderSaveSeq = useRef(0);
  const savedOrderRef = useRef<string[]>([]);

  useEffect(() => { setEditedIds(new Set()); }, [filter, query]);
  useEffect(() => { orderRef.current = order; }, [order]);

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
      savedOrderRef.current = [...payload.songs].sort(comparePriority).map(song => song.id);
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
    if (sort === 'priority') {
      sorted.sort(comparePriority);
    } else if (sort === 'newest') {
      sorted.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    } else if (sort === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === 'recent_update') {
      // Most recently updated first; songs never updated keep newest-first order.
      sorted.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
    }
    const ids = sorted.map(song => song.id);
    setOrder(ids);
    orderRef.current = ids;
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

  const canReorder = sort === 'priority' && filter === 'all' && query.trim() === '';
  const positions = useMemo(() => new Map(order.map((id, index) => [id, index + 1])), [order]);

  const saveOrder = useCallback((nextOrder: string[]) => {
    const seq = ++orderSaveSeq.current;
    setOrderError(null);
    // Ranks follow the new order straight away, so switching sorts and back
    // keeps it even before the save lands.
    const ranks = new Map(nextOrder.map((id, index) => [id, index + 1]));
    setSongs(prev => prev.map(song => ({ ...song, priorityRank: ranks.get(song.id) ?? null })));

    orderSaveQueue.current = orderSaveQueue.current.then(async () => {
      try {
        const response = await fetch('/api/workspace/snapshot/order', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ songIds: nextOrder }),
        });
        if (!response.ok) {
          const payload = await response.json().catch(() => null) as { error?: string } | null;
          throw new Error(payload?.error || 'Could not save the order. Please try again.');
        }
        // Saves run in order, so the last one that succeeded is what the
        // server holds: that is the order to fall back to if a later one fails.
        savedOrderRef.current = nextOrder;
      } catch (saveError) {
        if (seq !== orderSaveSeq.current) return;
        const previous = savedOrderRef.current;
        const previousRanks = new Map(previous.map((id, index) => [id, index + 1]));
        setSongs(prev => prev.map(song => ({ ...song, priorityRank: previousRanks.get(song.id) ?? null })));
        setOrder(previous);
        orderRef.current = previous;
        setOrderError(saveError instanceof Error ? saveError.message : 'Could not save the order. Please try again.');
      }
    });
  }, []);

  const songTitle = useCallback(
    (songId: string) => songs.find(song => song.id === songId)?.title ?? 'Song',
    [songs]
  );

  // Where the dragged row belongs: after every other row whose middle is
  // above the pointer.
  const moveDraggedRowTo = useCallback((clientY: number) => {
    const drag = dragRef.current;
    if (!drag) return;
    const current = orderRef.current;
    const others = current.filter(id => id !== drag.songId);
    let index = 0;
    for (const id of others) {
      const rect = rowRefs.current.get(id)?.getBoundingClientRect();
      if (!rect) continue;
      if (clientY > rect.top + rect.height / 2) index += 1;
    }
    const next = [...others.slice(0, index), drag.songId, ...others.slice(index)];
    if (!sameOrder(next, current)) {
      orderRef.current = next;
      setOrder(next);
    }
  }, []);

  const stopAutoScroll = useCallback(() => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = null;
  }, []);

  // Scroll the page while a row is held near the top or bottom edge, so a song
  // can be carried past what is on screen (on a phone especially).
  const autoScroll = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) { scrollFrame.current = null; return; }
    const y = drag.lastY;
    let delta = 0;
    if (y < AUTO_SCROLL_EDGE) delta = -Math.ceil((AUTO_SCROLL_EDGE - y) / 4);
    else if (y > window.innerHeight - AUTO_SCROLL_EDGE) delta = Math.ceil((y - (window.innerHeight - AUTO_SCROLL_EDGE)) / 4);
    if (delta !== 0) {
      window.scrollBy(0, delta);
      moveDraggedRowTo(y);
    }
    scrollFrame.current = requestAnimationFrame(autoScroll);
  }, [moveDraggedRowTo]);

  useEffect(() => stopAutoScroll, [stopAutoScroll]);

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, songId: string) {
    if (!canReorder || dragRef.current) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const pointerId = event.pointerId;
    dragRef.current = { songId, pointerId, startOrder: orderRef.current, lastY: event.clientY };
    setDraggingId(songId);
    stopAutoScroll();
    scrollFrame.current = requestAnimationFrame(autoScroll);

    // Listen on the window, not the handle: the row moves in the list while it
    // is dragged, and moving a node drops its pointer capture.
    const onMove = (moveEvent: globalThis.PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      moveEvent.preventDefault();
      const drag = dragRef.current;
      if (!drag) return;
      drag.lastY = moveEvent.clientY;
      moveDraggedRowTo(moveEvent.clientY);
    };
    const onEnd = (endEvent: globalThis.PointerEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      finishDragRef.current(endEvent.type === 'pointercancel');
    };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  }

  function finishDrag(cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    stopAutoScroll();
    setDraggingId(null);
    if (cancelled) {
      setOrder(drag.startOrder);
      orderRef.current = drag.startOrder;
      return;
    }
    const finalOrder = orderRef.current;
    if (!sameOrder(finalOrder, drag.startOrder)) {
      saveOrder(finalOrder);
      setAnnouncement(`${songTitle(drag.songId)} moved to position ${finalOrder.indexOf(drag.songId) + 1} of ${finalOrder.length}.`);
    }
  }

  const finishDragRef = useRef(finishDrag);
  finishDragRef.current = finishDrag;

  function handleHandleKeyDown(event: KeyboardEvent<HTMLButtonElement>, songId: string) {
    if (!canReorder) return;
    const current = orderRef.current;
    const from = current.indexOf(songId);
    let to = from;
    if (event.key === 'ArrowUp') to = from - 1;
    else if (event.key === 'ArrowDown') to = from + 1;
    else if (event.key === 'Home') to = 0;
    else if (event.key === 'End') to = current.length - 1;
    else return;
    event.preventDefault();
    if (from < 0 || to < 0 || to >= current.length || to === from) return;
    const next = [...current];
    next.splice(from, 1);
    next.splice(to, 0, songId);
    orderRef.current = next;
    setOrder(next);
    saveOrder(next);
    setAnnouncement(`${songTitle(songId)} moved to position ${to + 1} of ${next.length}.`);
  }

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
                <option value="priority">Priority</option>
                <option value="recent_update">Recently updated</option>
                <option value="title">A to Z</option>
                <option value="newest">Newest songs</option>
              </select>
            </div>
          </div>

          {sort === 'priority' && (
            <p className={styles.reorderHint}>
              {canReorder
                ? 'Drag the handle to set your shared priority order. Everyone in the workspace sees the same order.'
                : 'Clear the filter and search to drag songs into a new order.'}
            </p>
          )}
          {orderError && <p className={styles.orderError} role="alert">{orderError}</p>}
          <p className={styles.srOnly} aria-live="polite">{announcement}</p>

          {visibleSongs.length === 0 ? (
            <div className={styles.empty}>No songs match.</div>
          ) : (
            <ul className={`${styles.list} ${draggingId ? styles.listDragging : ''}`}>
              {visibleSongs.map(song => (
                <li
                  key={song.id}
                  ref={element => {
                    if (element) rowRefs.current.set(song.id, element);
                    else rowRefs.current.delete(song.id);
                  }}
                  className={[
                    styles.row,
                    sort === 'priority' ? styles.rowRanked : '',
                    draggingId === song.id ? styles.rowDragging : '',
                  ].filter(Boolean).join(' ')}
                >
                  {sort === 'priority' && (
                    <div className={styles.rankCell}>
                      {canReorder && (
                        <button
                          type="button"
                          className={styles.handle}
                          aria-label={`Reorder ${song.title}, position ${positions.get(song.id) ?? ''} of ${order.length}. Use the up and down arrow keys to move it.`}
                          title="Drag to reorder"
                          onPointerDown={event => handlePointerDown(event, song.id)}
                          onKeyDown={event => handleHandleKeyDown(event, song.id)}
                        >
                          <span aria-hidden="true">⠿</span>
                        </button>
                      )}
                      <span className={styles.rank} aria-hidden="true">{positions.get(song.id)}</span>
                    </div>
                  )}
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
