'use client';

import { useCallback, useEffect, useRef, useState, Suspense } from 'react';
import { artistNameFromWorkspace } from '@/lib/artistName';
import { rememberSongPreview } from '@/lib/songPreview';
import { useRouter } from 'next/navigation';
import { ActionStatus, getActionStatusLabel, getNextActionStatus, isOpenAction } from '@/lib/actionWorkflow';
import { type AwaitingResponseState, getAwaitingResponseLabel, type SongActivityItem } from '@/lib/collaborationSignals';
import { type AccountPlan, type PlanLimitType, isPlanAtLeast, getPlanDisplayName } from '@/lib/plans';
import { SongStatus, SONG_STATUS_VALUES, getSongStatusLabel } from '@/lib/songWorkflow';
import { getIdentity, clearAuth, clearIdentity } from '@/lib/auth';
import { useDialogFocus } from '@/lib/useDialogFocus';
import { createClient } from '@/lib/supabase';
import { clearDashboardScopes, liveArtworkUrl, readDashboardScope, writeDashboardScope } from '@/lib/dashboardScopeCache';
import AppShell from '@/components/AppShell';
import UpgradeModal from '@/components/UpgradeModal';
import UpgradeSuccessModal from '@/components/UpgradeSuccessModal';
import StorageUsageNotice from '@/components/StorageUsageNotice';
import styles from './dashboard.module.css';

const supabase = createClient();

interface Song {
  id: string;
  title: string;
  image_url?: string | null;
  imageUploading?: boolean;
  created_at?: string;
  status: SongStatus;
  latestVersionId: string | null;
  latestVersionNumber: number | null;
  latestVersionLabel: string | null;
  latestVersionCreatedAt: string | null;
  latestVersionFilePath?: string | null;
  latestVersionAudioUrl?: string | null;
  commentCount: number;
  unresolvedActionCount: number;
  assignedToMeCount: number;
  needsAttention: boolean;
  awaitingResponse: AwaitingResponseState;
  activeContextVersionId: string | null;
  assignedContextVersionId: string | null;
  awaitingThreadId: string | null;
  awaitingVersionId: string | null;
  activityFeed: SongActivityItem[];
  latestActivityAt: string | null;
  hasNewActivity: boolean;
}

interface Action {
  id: string;
  description: string;
  status: ActionStatus;
  suggested_by: string;
  timestamp_seconds?: number;
  song_id: string;
  songTitle?: string;
  assigned_to_user_id?: string | null;
  assigned_to_name?: string | null;
}

interface BootstrapPayload {
  identity: {
    userId: string;
    email: string | null;
    profileId: string;
    displayName: string;
    avatarUrl: string | null;
    authorName: string;
    workspaceId: string;
    workspaceName: string;
    workspaceImageUrl: string | null;
    workspaceSlug: string | null;
    membershipRole: 'owner' | 'member';
  };
  workspace: {
    plan: AccountPlan;
    storageBytesUsed?: number | null;
  };
}

interface DashboardSongsPayload extends BootstrapPayload {
  songs: Array<{
    id: string;
    title: string;
    image_url?: string | null;
    created_at?: string | null;
    status: SongStatus;
    latestVersionId: string | null;
    latestVersionNumber: number | null;
    latestVersionLabel: string | null;
    latestVersionCreatedAt: string | null;
    latestVersionFilePath?: string | null;
    commentCount: number;
    unresolvedActionCount: number;
    assignedToMeCount: number;
    needsAttention: boolean;
    awaitingResponse: AwaitingResponseState;
    activeContextVersionId: string | null;
    assignedContextVersionId: string | null;
    awaitingThreadId: string | null;
    awaitingVersionId: string | null;
    activityFeed: SongActivityItem[];
    latestActivityAt: string | null;
  }>;
  actions?: Action[];
}

interface VersionPayload {
  version?: {
    file_path?: string | null;
    audioUrl?: string | null;
    audioMissing?: boolean;
  } | null;
}

interface CachedDashboardSongs {
  version: 1;
  cachedAt: number;
  songs: Song[];
}

interface DashboardPerformanceTrace {
  id: string;
  startedAt: number;
  bypassCache: boolean;
}

// Cached songs are shown instantly and always refreshed in the background,
// so this only limits how old a list may be when it is first painted.
const DASHBOARD_CACHE_TTL_MS = 30 * 60 * 1000;

// Next-track preload is held in memory, so cap it. Existing versions over
// this memory budget continue to stream from the network.
const MAX_PRELOAD_BYTES = 64 * 1024 * 1024;
// Background playback watchdog: if the audio makes no progress for this long
// while it should be playing, report it as not playing (so the lock screen
// clock stops) and then reload the track from where it stopped.
const STALL_REPORT_MS = 2500;
const STALL_RECOVER_MS = 10000;
const MAX_RECOVERY_ATTEMPTS = 2;

type PreloadedAudio = {
  status: 'loading' | 'ready' | 'skipped';
  objectUrl: string | null;
  controller: AbortController;
};

// Keep audio URLs already resolved for the current version when the song list
// is refreshed (e.g. on returning to the tab), so playback never has to
// re-resolve them. A newer version (different latestVersionId) is not carried.
function carryResolvedAudioUrls(nextSongs: Song[], known: Song[]): Song[] {
  const resolved = new Map<string, { versionId: string | null; url: string; filePath: string | null }>();
  for (const song of known) {
    if (song.latestVersionAudioUrl) {
      resolved.set(song.id, {
        versionId: song.latestVersionId ?? null,
        url: song.latestVersionAudioUrl,
        filePath: song.latestVersionFilePath ?? null,
      });
    }
  }
  if (resolved.size === 0) return nextSongs;
  return nextSongs.map(song => {
    const hit = resolved.get(song.id);
    if (!hit || song.latestVersionAudioUrl || hit.versionId !== (song.latestVersionId ?? null)) return song;
    return {
      ...song,
      latestVersionAudioUrl: hit.url,
      latestVersionFilePath: song.latestVersionFilePath ?? hit.filePath,
    };
  });
}

function createDashboardPerformanceTrace(): DashboardPerformanceTrace | null {
  if (typeof window === 'undefined') return null;
  if (new URLSearchParams(window.location.search).get('perf') !== '1') return null;

  return {
    id: typeof window.crypto?.randomUUID === 'function'
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    startedAt: performance.now(),
    bypassCache: new URLSearchParams(window.location.search).get('cache') === 'skip',
  };
}

function logDashboardPerformance(
  trace: DashboardPerformanceTrace | null,
  event: string,
  details: Record<string, number | string | boolean | null> = {}
) {
  if (!trace) return;

  console.info('[dashboard-performance]', JSON.stringify({
    traceId: trace.id,
    event,
    elapsedMs: Math.round((performance.now() - trace.startedAt) * 10) / 10,
    cacheBypassed: trace.bypassCache,
    ...details,
  }));
}

function logDashboardVisible(
  trace: DashboardPerformanceTrace | null,
  source: 'cache' | 'network'
) {
  if (!trace) return;

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      logDashboardPerformance(trace, 'songs-visible', { source });
    });
  });
}

function getWorkspaceScope(viewerKey: string, workspaceId: string | null) {
  return `${viewerKey}:${workspaceId ?? 'legacy'}`;
}

function getSongSeenStorageKey(viewerKey: string, workspaceId: string | null) {
  return `song-review-song-seen:${getWorkspaceScope(viewerKey, workspaceId)}`;
}

// Cached cards keep their song data but drop signed artwork links that have
// expired, so a returning visit never fires one session check per card.
function withLiveArtwork(songs: Song[]): Song[] {
  const now = Date.now();
  return songs.map(song => {
    const imageUrl = liveArtworkUrl(song.image_url, now);
    return imageUrl === (song.image_url ?? null) ? song : { ...song, image_url: imageUrl };
  });
}

function getSongCacheKey(viewerKey: string, workspaceId: string | null) {
  return `song_review_song_cache_${getWorkspaceScope(viewerKey, workspaceId)}`;
}

function getComparableTime(value?: string | null) {
  return value ? new Date(value).getTime() : 0;
}

function buildShuffledQueue(queue: Song[], currentSongId: string) {
  const currentSong = queue.find(song => song.id === currentSongId);
  const remainingSongs = queue.filter(song => song.id !== currentSongId);

  for (let index = remainingSongs.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [remainingSongs[index], remainingSongs[swapIndex]] = [remainingSongs[swapIndex], remainingSongs[index]];
  }

  return currentSong ? [currentSong, ...remainingSongs] : remainingSongs;
}

function formatActivityTime(value: string | null) {
  if (!value) return '';

  const date = new Date(value);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function formatActivityTimestamp(value: string | null) {
  if (!value) return 'No recent activity';

  const date = new Date(value);
  return date.toLocaleString([], {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function DashboardContent() {
  const router = useRouter();
  const [identity, setIdentity] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [viewerKey, setViewerKey] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [storageBytesUsed, setStorageBytesUsed] = useState<number | null>(null);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [workspacePlan, setWorkspacePlan] = useState<AccountPlan | null>(null);
  const [workspaceName, setWorkspaceName] = useState<string | null>(null);
  const [workspaceImageUrl, setWorkspaceImageUrl] = useState<string | null>(null);
  const [membershipRole, setMembershipRole] = useState<'owner' | 'member' | null>(null);

  const [songs, setSongs] = useState<Song[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileTab, setMobileTab] = useState<'songs' | 'actions'>('songs');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [actionFilter, setActionFilter] = useState<'all' | 'open' | 'assigned_to_me' | Action['status']>('all');
  const [songFilter, setSongFilter] = useState<'all' | 'needs_attention' | 'assigned_to_me' | SongStatus>('all');
  const [songSort, setSongSort] = useState<'activity' | 'upload' | 'title'>('activity');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [sheetSongId, setSheetSongId] = useState<string | null>(null);
  const [sheetEditTitle, setSheetEditTitle] = useState('');
  const [sheetTitleSaving, setSheetTitleSaving] = useState(false);
  const [openOverlayId, setOpenOverlayId] = useState<string | null>(null);

  // New song modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  // Inline rename
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Delete confirm
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingSongId, setDeletingSongId] = useState<string | null>(null);
  const [fadingSongIds, setFadingSongIds] = useState<string[]>([]);
  const [upgradeModalType, setUpgradeModalType] = useState<PlanLimitType | null>(null);
  const newSongDialogRef = useRef<HTMLDivElement>(null);
  const deleteSongDialogRef = useRef<HTMLDivElement>(null);
  const inviteAcceptedDialogRef = useRef<HTMLDivElement>(null);
  const songSheetDialogRef = useRef<HTMLDivElement>(null);

  // Cover art uploads
  const coverInputRef = useRef<HTMLInputElement>(null);
  const coverUploadTargetId = useRef<string | null>(null);

  // Dashboard audio player
  const audioRef = useRef<HTMLAudioElement>(null);
  // Next-track preload: the upcoming track is downloaded into an in-memory
  // Blob so the end-of-track changeover needs no network at all. iOS ignores
  // preload on hidden media elements, so a second <audio> did not help there.
  // Keyed by the track's public audio URL.
  const preloadedAudioRef = useRef(new Map<string, PreloadedAudio>());
  // The network URL of the track currently loaded in audioRef (its src may be
  // a blob: URL). Stall/error recovery reloads from this.
  const currentNetworkUrlRef = useRef<string | null>(null);
  const stallWatchRef = useRef<{ timers: number[]; armedAt: number } | null>(null);
  const recoveryAttemptsRef = useRef(0);
  const pendingResumeAtRef = useRef<number | null>(null);

  // Free preloaded audio and pending stall timers when leaving the dashboard.
  useEffect(() => {
    const preloaded = preloadedAudioRef.current;
    const stallWatch = stallWatchRef;
    return () => {
      stallWatch.current?.timers.forEach(timer => window.clearTimeout(timer));
      stallWatch.current = null;
      preloaded.forEach(entry => {
        entry.controller.abort();
        if (entry.objectUrl) URL.revokeObjectURL(entry.objectUrl);
      });
      preloaded.clear();
    };
  }, []);
  const miniPlayerRef = useRef<HTMLDivElement>(null);
  const queueRef = useRef<Song[]>([]);
  const sourceQueueRef = useRef<Song[]>([]);
  const queueIndexRef = useRef(0);
  const shuffleEnabledRef = useRef(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [playerCurrentTime, setPlayerCurrentTime] = useState(0);
  const [playerDuration, setPlayerDuration] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    const miniPlayer = miniPlayerRef.current;

    if (!playingId || !miniPlayer) {
      root.style.removeProperty('--tsr-player-safe-area');
      return;
    }

    const updatePlayerSafeArea = () => {
      const height = Math.ceil(miniPlayer.getBoundingClientRect().height);
      root.style.setProperty('--tsr-player-safe-area', `${height}px`);
    };

    updatePlayerSafeArea();
    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(updatePlayerSafeArea);
    observer?.observe(miniPlayer);
    window.addEventListener('resize', updatePlayerSafeArea);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updatePlayerSafeArea);
      root.style.removeProperty('--tsr-player-safe-area');
    };
  }, [playingId]);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [showUpgradeSuccessModal, setShowUpgradeSuccessModal] = useState(false);
  const [acceptedInviteWorkspaceName, setAcceptedInviteWorkspaceName] = useState<string | null>(null);

  const closeNewSongDialog = useCallback(() => setShowNewModal(false), []);
  const closeDeleteSongDialog = useCallback(() => {
    if (deletingSongId !== deletingId) setDeletingId(null);
  }, [deletingId, deletingSongId]);
  const closeInviteAcceptedDialog = useCallback(() => setAcceptedInviteWorkspaceName(null), []);
  const closeSongSheetDialog = useCallback(() => setSheetSongId(null), []);

  useDialogFocus(showNewModal, closeNewSongDialog, newSongDialogRef);
  useDialogFocus(Boolean(deletingId), closeDeleteSongDialog, deleteSongDialogRef);
  useDialogFocus(
    Boolean(acceptedInviteWorkspaceName),
    closeInviteAcceptedDialog,
    inviteAcceptedDialogRef
  );
  useDialogFocus(Boolean(sheetSongId), closeSongSheetDialog, songSheetDialogRef);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Sign-out error:', error);
    } finally {
      if (viewerKey && typeof window !== 'undefined') {
        window.localStorage.removeItem(getSongCacheKey(viewerKey, workspaceId));
        window.localStorage.removeItem(getSongSeenStorageKey(viewerKey, workspaceId));
      }
      clearDashboardScopes();
      clearAuth();
      clearIdentity();
      window.location.assign('/');
    }
  };

  useEffect(() => {
    let mounted = true;

    async function restoreCachedDashboard(performanceTrace: DashboardPerformanceTrace | null) {
      if (typeof window === 'undefined') return;
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user?.id;
      if (!userId || !mounted) return;

      const scope = readDashboardScope<AccountPlan>(userId);
      if (!scope) return;

      const cachedSongs = window.localStorage.getItem(getSongCacheKey(userId, scope.workspaceId));
      if (!cachedSongs) return;

      const cachedPayload = JSON.parse(cachedSongs) as CachedDashboardSongs;
      const isFresh = cachedPayload?.version === 1
        && Number.isFinite(cachedPayload.cachedAt)
        && Date.now() - cachedPayload.cachedAt < DASHBOARD_CACHE_TTL_MS;
      if (!isFresh || !Array.isArray(cachedPayload.songs) || cachedPayload.songs.length === 0) return;
      if (!mounted) return;

      setIdentity(scope.identity.authorName || scope.identity.displayName || 'U');
      setAvatarUrl(scope.identity.avatarUrl ?? null);
      setWorkspacePlan(scope.plan);
      setWorkspaceName(scope.identity.workspaceName);
      setWorkspaceImageUrl(liveArtworkUrl(scope.identity.workspaceImageUrl));
      setMembershipRole(scope.identity.membershipRole);
      setSongs(prev => carryResolvedAudioUrls(withLiveArtwork(cachedPayload.songs), [...prev, ...queueRef.current]));
      setLoading(false);
      logDashboardVisible(performanceTrace, 'cache');
    }

    async function initializeDashboard() {
      const performanceTrace = createDashboardPerformanceTrace();

      try {
        logDashboardPerformance(performanceTrace, 'dashboard-request-start');
        const responsePromise = fetch('/api/dashboard', {
          cache: 'no-store',
          headers: performanceTrace
            ? { 'x-song-room-performance-trace': performanceTrace.id }
            : undefined,
        });

        // While the canonical request is in flight, paint the songs this user
        // last saw in this workspace. The response below always replaces them.
        if (!performanceTrace?.bypassCache) {
          await restoreCachedDashboard(performanceTrace).catch(() => undefined);
        }

        const response = await responsePromise;
        logDashboardPerformance(performanceTrace, 'dashboard-request-finish', {
          status: response.status,
          serverTiming: response.headers.get('server-timing'),
        });
        const payload = await response.json().catch(() => null) as DashboardSongsPayload | null;

        if (response.ok && payload && Array.isArray(payload.songs)) {
          if (!mounted) return;

          writeDashboardScope(payload);
          setIdentity(payload.identity.authorName || payload.identity.displayName || 'U');
          setAvatarUrl(payload.identity.avatarUrl ?? null);
          setViewerKey(payload.identity.userId);
          setWorkspaceId(payload.identity.workspaceId);
          setWorkspacePlan(payload.workspace.plan);
          setStorageBytesUsed(typeof payload.workspace.storageBytesUsed === 'number' ? payload.workspace.storageBytesUsed : null);
          setWorkspaceName(payload.identity.workspaceName);
          setWorkspaceImageUrl(payload.identity.workspaceImageUrl ?? null);
          setMembershipRole(payload.identity.membershipRole);
          setBootstrapError(null);
          await loadAll(
            payload.identity.userId,
            payload.identity.workspaceId,
            performanceTrace,
            payload
          );
          return;
        }

        const legacyIdentity = getIdentity();
        if (!mounted) return;

        if (legacyIdentity) {
          setIdentity(legacyIdentity);
          setAvatarUrl(null);
          setViewerKey(legacyIdentity);
          setWorkspaceId(null);
          setWorkspacePlan(null);
          setWorkspaceName(null);
          setWorkspaceImageUrl(null);
          setMembershipRole(null);
          setBootstrapError(null);
          await loadAll(legacyIdentity, null);
          return;
        }

        router.push('/login?redirectTo=%2Fdashboard');
      } catch (error) {
        console.error('Dashboard bootstrap error:', error);
        if (!mounted) return;

        const legacyIdentity = getIdentity();
        if (legacyIdentity) {
          setIdentity(legacyIdentity);
          setAvatarUrl(null);
          setViewerKey(legacyIdentity);
          setWorkspaceId(null);
          setWorkspacePlan(null);
          setWorkspaceName(null);
          setWorkspaceImageUrl(null);
          setMembershipRole(null);
          setBootstrapError(null);
          await loadAll(legacyIdentity, null);
          return;
        }

        setBootstrapError('Could not load your dashboard session.');
        setLoading(false);
      }
    }

    void initializeDashboard();

    return () => {
      mounted = false;
    };
  }, [router]);

  const activationSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const billingState = params.get('billing');
    const sessionId = params.get('session_id');

    if (billingState !== 'success' || !sessionId) return;
    if (activationSessionRef.current === sessionId) return;

    activationSessionRef.current = sessionId;

    async function activateBilling() {
      try {
        setBillingError(null);

        const response = await fetch('/api/billing/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });

        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            payload && typeof payload.error === 'string'
              ? payload.error
              : 'Could not activate the paid plan.'
          );
        }

        setWorkspacePlan('pro');
        setShowUpgradeSuccessModal(true);
        params.delete('billing');
        params.delete('session_id');
        const nextQuery = params.toString();
        const nextUrl = nextQuery
          ? `${window.location.pathname}?${nextQuery}`
          : window.location.pathname;
        window.history.replaceState({}, '', nextUrl);
      } catch (activationError) {
        const message =
          activationError instanceof Error
            ? activationError.message
            : 'Could not activate the paid plan.';
        console.error('Billing activation client error:', activationError);
        setBillingError(message);
      }
    }

    void activateBilling();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const acceptedWorkspace = params.get('inviteAccepted');
    if (!acceptedWorkspace) return;

    setAcceptedInviteWorkspaceName(acceptedWorkspace);
    params.delete('inviteAccepted');
    const nextQuery = params.toString();
    const nextUrl = nextQuery
      ? `${window.location.pathname}?${nextQuery}`
      : window.location.pathname;
    window.history.replaceState({}, '', nextUrl);
  }, []);

  useEffect(() => {
    if (!viewerKey) return;

    let lastReloadAt = 0;
    const reload = () => {
      const now = Date.now();
      if (now - lastReloadAt < 1000) return;
      lastReloadAt = now;
      void loadAll(viewerKey, workspaceId);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        reload();
      }
    };

    window.addEventListener('focus', reload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', reload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [viewerKey, workspaceId]);

  async function loadAll(
    currentIdentity: string | null = viewerKey,
    currentWorkspaceId: string | null = workspaceId,
    performanceTrace: DashboardPerformanceTrace | null = createDashboardPerformanceTrace(),
    prefetchedPayload: DashboardSongsPayload | null = null
  ) {
    if (currentIdentity && currentWorkspaceId && typeof window !== 'undefined') {
      window.localStorage.removeItem(`song_review_song_cache_${currentIdentity}`);
      window.localStorage.removeItem(`song-review-song-seen:${currentIdentity}`);
    }

    // Stale-while-revalidate: show cached songs instantly, fetch fresh in background
    const cacheKey = currentIdentity ? getSongCacheKey(currentIdentity, currentWorkspaceId) : null;
    const cached = !prefetchedPayload && !performanceTrace?.bypassCache && cacheKey && typeof window !== 'undefined'
      ? window.localStorage.getItem(cacheKey)
      : null;

    if (cached) {
      try {
        const cachedPayload = JSON.parse(cached) as CachedDashboardSongs;
        const isFresh = cachedPayload?.version === 1
          && Number.isFinite(cachedPayload.cachedAt)
          && Date.now() - cachedPayload.cachedAt < DASHBOARD_CACHE_TTL_MS;
        if (isFresh && Array.isArray(cachedPayload.songs) && cachedPayload.songs.length > 0) {
          setSongs(prev => carryResolvedAudioUrls(withLiveArtwork(cachedPayload.songs), [...prev, ...queueRef.current]));
          setLoading(false); // show cached songs immediately
          logDashboardVisible(performanceTrace, 'cache');
          // Fetch fresh in background — no loading spinner
          void loadSongs(currentIdentity, currentWorkspaceId, undefined, cacheKey, performanceTrace);
          return;
        }
        if (cacheKey) window.localStorage.removeItem(cacheKey);
      } catch {
        if (cacheKey) window.localStorage.removeItem(cacheKey);
      }
    }

    // No cache — show loading, fetch fresh
    setLoading(true);
    await loadSongs(
      currentIdentity,
      currentWorkspaceId,
      undefined,
      cacheKey,
      performanceTrace,
      prefetchedPayload
    );
    setLoading(false);
    logDashboardVisible(performanceTrace, 'network');
  }

  async function loadSongs(
    currentIdentity: string | null = viewerKey,
    currentWorkspaceId: string | null = workspaceId,
    endpoint = '/api/dashboard',
    cacheKey: string | null = null,
    performanceTrace: DashboardPerformanceTrace | null = null,
    prefetchedPayload: DashboardSongsPayload | null = null
  ) {
    let payload = prefetchedPayload;

    if (!payload) {
      logDashboardPerformance(performanceTrace, 'dashboard-request-start');
      const response = await fetch(endpoint, {
        cache: 'no-store',
        headers: performanceTrace
          ? { 'x-song-room-performance-trace': performanceTrace.id }
          : undefined,
      });
      logDashboardPerformance(performanceTrace, 'dashboard-request-finish', {
        status: response.status,
        serverTiming: response.headers.get('server-timing'),
      });
      payload = await response.json().catch(() => null) as DashboardSongsPayload | null;

      if (!response.ok) {
        console.error('Dashboard songs load error:', payload);
        return false;
      }
    }

    if (!Array.isArray(payload?.songs)) {
      console.error('Dashboard songs load error:', payload);
      return false;
    }

    const seenMap = typeof window !== 'undefined' && currentIdentity
      ? JSON.parse(window.localStorage.getItem(getSongSeenStorageKey(currentIdentity, currentWorkspaceId)) || '{}') as Record<string, string>
      : {};
    const nextSeenMap = { ...seenMap };
    let seededSeenMap = false;

    const assembled: Song[] = payload.songs.map(song => {
      const latestActivityAt = song.latestActivityAt ?? null;

      if (currentIdentity && latestActivityAt && !nextSeenMap[song.id]) {
        nextSeenMap[song.id] = latestActivityAt;
        seededSeenMap = true;
      }

      return {
        id: song.id,
        title: song.title,
        image_url: song.image_url ?? null,
        created_at: song.created_at,
        status: song.status,
        latestVersionId: song.latestVersionId,
        latestVersionNumber: song.latestVersionNumber,
        latestVersionLabel: song.latestVersionLabel,
        latestVersionCreatedAt: song.latestVersionCreatedAt,
        latestVersionFilePath: song.latestVersionFilePath ?? null,
        commentCount: song.commentCount,
        unresolvedActionCount: song.unresolvedActionCount,
        assignedToMeCount: song.assignedToMeCount,
        needsAttention: song.needsAttention,
        awaitingResponse: song.awaitingResponse,
        activeContextVersionId: song.activeContextVersionId,
        assignedContextVersionId: song.assignedContextVersionId,
        awaitingThreadId: song.awaitingThreadId,
        awaitingVersionId: song.awaitingVersionId,
        activityFeed: Array.isArray(song.activityFeed) ? song.activityFeed : [],
        latestActivityAt: song.latestActivityAt,
        hasNewActivity: Boolean(
          song.latestActivityAt &&
          nextSeenMap[song.id] &&
          new Date(song.latestActivityAt).getTime() > new Date(nextSeenMap[song.id]).getTime()
        ),
      };
    });

    if (currentIdentity && seededSeenMap && typeof window !== 'undefined') {
      window.localStorage.setItem(getSongSeenStorageKey(currentIdentity, currentWorkspaceId), JSON.stringify(nextSeenMap));
    }

    // Cache the assembled song list for instant render on next load
    if (cacheKey && typeof window !== 'undefined') {
      try {
        const cachePayload: CachedDashboardSongs = {
          version: 1,
          cachedAt: Date.now(),
          songs: assembled,
        };
        window.localStorage.setItem(cacheKey, JSON.stringify(cachePayload));
      } catch {
        // localStorage full — ignore
      }
    }

    setSongs(prev => carryResolvedAudioUrls(assembled, [...prev, ...queueRef.current]));
    if (Array.isArray(payload.actions)) {
      setActions(payload.actions);
    }
    return true;
  }

  async function loadActions() {
    const response = await fetch('/api/actions', { cache: 'no-store' });
    const payload = await response.json().catch(() => null);

    if (!response.ok || !Array.isArray(payload?.actions)) {
      console.error('Dashboard actions load error:', payload);
      return;
    }

    setActions(payload.actions);
  }

  async function toggleAction(action: Action) {
    const newStatus = getNextActionStatus(action.status);
    await fetch(`/api/actions/${action.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    await loadActions();
  }

  async function createSong() {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/songs/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        if (payload?.error === 'PLAN_LIMIT_REACHED' && payload?.limitType === 'storage') {
          setUpgradeModalType('storage');
          setShowNewModal(false);
          setNewTitle('');
          return;
        }
        const message = payload && typeof payload.error === 'string'
          ? payload.error
          : 'Could not create song. Please try again.';
        throw new Error(message);
      }

      if (!payload?.songId || typeof payload.songId !== 'string') {
        throw new Error('Song creation returned an invalid response.');
      }

      const { songId } = payload;

      setShowNewModal(false);
      setNewTitle('');
      await loadSongs();
      // Navigate to song page (no version yet)
      router.push(`/songs/${songId}`);
    } catch (error) {
      console.error('Create song error:', error);
      window.alert(error instanceof Error ? error.message : 'Could not create song. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  async function commitRename(id: string, nextTitle = editTitle) {
    const trimmed = nextTitle.trim();
    if (!trimmed) {
      setEditingId(null);
      return false;
    }

    const previousTitle = songs.find(song => song.id === id)?.title ?? '';
    try {
      const res = await fetch(`/api/songs/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          payload && typeof payload.error === 'string'
            ? payload.error
            : 'Could not rename song.'
        );
      }

      setSongs(prev => prev.map(s => s.id === id ? { ...s, title: trimmed } : s));
      return true;
    } catch (error) {
      console.error('Rename song error:', error);
      setSongs(prev => prev.map(s => s.id === id ? { ...s, title: previousTitle } : s));
      window.alert(error instanceof Error ? error.message : 'Could not rename song.');
      return false;
    } finally {
      setEditingId(null);
    }
  }

  async function saveSheetTitle(song: Song) {
    if (sheetTitleSaving) return;

    const trimmed = sheetEditTitle.trim();
    if (!trimmed || trimmed === song.title) return;

    setSheetTitleSaving(true);
    try {
      const saved = await commitRename(song.id, trimmed);
      if (saved) setSheetEditTitle(trimmed);
    } finally {
      setSheetTitleSaving(false);
    }
  }

  async function deleteSong(id: string) {
    if (deletingSongId) return;

    setDeletingSongId(id);

    // Give the user immediate feedback in the modal, then start fading the card out.
    window.setTimeout(() => {
      setFadingSongIds(prev => prev.includes(id) ? prev : [...prev, id]);
      setDeletingId(null);
    }, 500);

    try {
      const res = await fetch(`/api/songs/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error('Delete failed');
      }

      window.setTimeout(() => {
        setSongs(prev => prev.filter(s => s.id !== id));
        setFadingSongIds(prev => prev.filter(songId => songId !== id));
        setDeletingSongId(current => (current === id ? null : current));
      }, 950);
    } catch (error) {
      console.error('Delete song error:', error);
      setFadingSongIds(prev => prev.filter(songId => songId !== id));
      setDeletingSongId(null);
      setDeletingId(null);
      await loadSongs();
      window.alert('That song could not be deleted. Please try again.');
    }
  }

  async function uploadCoverArt(file: File, songId: string) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      window.alert('Choose a JPEG, PNG, or WebP image that is 5MB or smaller.');
      return;
    }

    // Mark uploading state on the card
    setSongs(prev => prev.map(s => s.id === songId ? { ...s, imageUploading: true } : s));
    try {
      const formData = new FormData();
      formData.append('songId', songId);
      formData.append('file', file);
      const res = await fetch('/api/songs/upload-image', { method: 'POST', body: formData });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        console.error('Image upload failed', body);
        setSongs(prev => prev.map(s => s.id === songId ? { ...s, imageUploading: false } : s));
        window.alert(body?.error || 'That image could not be uploaded. Please try again.');
        return;
      }
      const { imageUrl } = await res.json();
      setSongs(prev => prev.map(s => s.id === songId ? { ...s, image_url: imageUrl, imageUploading: false } : s));
    } catch (e) {
      console.error('Image upload error:', e);
      setSongs(prev => prev.map(s => s.id === songId ? { ...s, imageUploading: false } : s));
      window.alert('That image could not be uploaded. Please try again.');
    }
  }

  async function updateSongStatus(songId: string, status: SongStatus) {
    const response = await fetch(`/api/songs/${songId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      console.error('Song status update error:', payload);
      window.alert(
        payload && typeof payload.error === 'string'
          ? payload.error
          : 'Could not update song status.'
      );
      return;
    }

    setSongs(prev => prev.map(song => (
      song.id === songId
        ? { ...song, status }
        : song
    )));
  }

  function toggleSongInfo(songId: string) {
    setExpandedCardId(prev => (prev === songId ? null : songId));
  }

  function songNeedsAttention(song: Song) {
    return song.assignedToMeCount > 0;
  }

  function getMetaPillLabel(song: Song) {
    if (song.assignedToMeCount > 0) {
      return `${song.assignedToMeCount} assigned to me`;
    }

    return `${song.unresolvedActionCount} action${song.unresolvedActionCount !== 1 ? 's' : ''}`;
  }


  function handleSongInfoClick(event: React.MouseEvent<HTMLButtonElement>, songId: string, isListView: boolean) {
    event.stopPropagation();

    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      const song = songs.find(candidate => candidate.id === songId);
      setSheetEditTitle(song?.title ?? '');
      setSheetSongId(songId);
      return;
    }

    if (isListView) {
      toggleSongInfo(songId);
      return;
    }

    setOpenOverlayId(prev => (prev === songId ? null : songId));
  }

  function markSongSeen(songId: string) {
    if (!viewerKey || typeof window === 'undefined') return;

    const storageKey = getSongSeenStorageKey(viewerKey, workspaceId);
    const seenMap = JSON.parse(window.localStorage.getItem(storageKey) || '{}') as Record<string, string>;
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ ...seenMap, [songId]: new Date().toISOString() })
    );
  }

  function openSongContext(
    song: Song,
    options?: {
      versionId?: string | null;
      focus?: 'actions' | 'threads';
      actionFilter?: 'open' | 'assigned_to_me';
      actionsTab?: 'this_version' | 'all_versions';
      threadId?: string | null;
    }
  ) {
    markSongSeen(song.id);
    rememberSongPreview({ id: song.id, title: song.title, imageUrl: song.image_url ?? null });

    const targetVersionId = options?.versionId ?? song.latestVersionId;
    if (!targetVersionId) {
      router.push(`/songs/${song.id}`);
      return;
    }

    const params = new URLSearchParams();
    if (options?.focus) params.set('focus', options.focus);
    if (options?.actionFilter) params.set('actionFilter', options.actionFilter);
    if (options?.actionsTab) params.set('actionsTab', options.actionsTab);
    if (options?.threadId) params.set('thread', options.threadId);

    const href = params.size > 0
      ? `/songs/${song.id}/versions/${targetVersionId}?${params.toString()}`
      : `/songs/${song.id}/versions/${targetVersionId}`;

    router.push(href);
  }

  function setMediaSession(song: Song) {
    if (!('mediaSession' in navigator)) return;

    const artwork: MediaImage[] = song.image_url
      ? [{ src: song.image_url, sizes: '512x512', type: 'image/jpeg' }]
      : [];

    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: artistNameFromWorkspace(workspaceName),
      album: 'Song Room',
      artwork,
    });

    navigator.mediaSession.setActionHandler('play', () => {
      resumeOrRecover();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      audioRef.current?.pause();
      setIsPlaying(false);
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      void skipTrack('prev');
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      void skipTrack('next');
    });
    // Intent at track start. The element's own events (playing / waiting /
    // pause) keep this truthful afterwards — see the stall watchdog.
    navigator.mediaSession.playbackState = 'playing';
  }

  function setMediaPlaybackState(state: MediaSessionPlaybackState) {
    if (!('mediaSession' in navigator)) return;
    try { navigator.mediaSession.playbackState = state; } catch { /* ignore */ }
  }

  function getDashboardAudioError() {
    return 'This audio file could not be prepared for playback. Open the song and try again.';
  }

  // When `silent` is true (background hydration / preloading upcoming tracks)
  // we never surface alerts — the user may be running with the phone locked.
  async function resolveLatestVersionAudioUrl(song: Song, opts?: { silent?: boolean; retried?: boolean }) {
    const silent = opts?.silent ?? false;
    if (song.latestVersionAudioUrl) return song.latestVersionAudioUrl;
    if (!song.latestVersionId) return null;

    try {
      const response = await fetch(`/api/versions/${song.latestVersionId}`, { cache: 'no-store' });
      const payload = await response.json().catch(() => null) as VersionPayload | null;

      if (response.status === 401 && !opts?.retried) {
        // The session can expire while the phone is locked (the Supabase client
        // pauses token refresh on hidden pages). Refresh once and retry rather
        // than failing silently.
        const { error: refreshError } = await supabase.auth.refreshSession();
        if (!refreshError) {
          return resolveLatestVersionAudioUrl(song, { ...opts, retried: true });
        }
      }

      if (!response.ok) {
        console.error('Dashboard version load error:', payload);
        if (!silent) {
          window.alert(response.status === 401
            ? 'You have been signed out. Reload the page to sign back in.'
            : getDashboardAudioError());
        }
        return null;
      }

      if (payload?.version?.audioMissing) {
        if (!silent) window.alert('This version was created, but its audio file was not found in storage. Please upload the version again.');
        return null;
      }

      const audioUrl = payload?.version?.audioUrl ?? null;
      const filePath = payload?.version?.file_path ?? null;
      if (!audioUrl) {
        if (!silent) window.alert(getDashboardAudioError());
        return null;
      }

      setSongs(prev => prev.map(existing => (
        existing.id === song.id
          ? { ...existing, latestVersionFilePath: filePath, latestVersionAudioUrl: audioUrl }
          : existing
      )));
      queueRef.current = queueRef.current.map(existing => (
        existing.id === song.id
          ? { ...existing, latestVersionFilePath: filePath, latestVersionAudioUrl: audioUrl }
          : existing
      ));
      sourceQueueRef.current = sourceQueueRef.current.map(existing => (
        existing.id === song.id
          ? { ...existing, latestVersionFilePath: filePath, latestVersionAudioUrl: audioUrl }
          : existing
      ));

      return audioUrl;
    } catch (error) {
      console.error('Resolve latest version audio error:', error);
      if (!silent) window.alert(getDashboardAudioError());
      return null;
    }
  }

  // Report playback position to the OS so lock-screen / CarPlay / Android Auto
  // scrubbers stay accurate and reliably expose next/prev affordances.
  function updatePositionState() {
    if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') return;
    const audio = audioRef.current;
    if (!audio) return;
    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: audio.playbackRate || 1,
        position: Math.min(audio.currentTime || 0, duration),
      });
    } catch { /* some browsers reject positionState in cross-origin frames */ }
  }

  // Download the *next* track into an in-memory Blob while the current one
  // plays, so the changeover swaps to a local blob: URL with no network. One
  // track only (plus the current one), capped at MAX_PRELOAD_BYTES; larger or
  // failed downloads fall back to streaming. Safe to call repeatedly.
  function primeNextPreload() {
    const nextUrl = queueRef.current[queueIndexRef.current + 1]?.latestVersionAudioUrl ?? null;
    releasePreloadsExcept([currentNetworkUrlRef.current, nextUrl]);
    if (!nextUrl || preloadedAudioRef.current.has(nextUrl)) return;

    const entry: PreloadedAudio = { status: 'loading', objectUrl: null, controller: new AbortController() };
    preloadedAudioRef.current.set(nextUrl, entry);

    void (async () => {
      try {
        const response = await fetch(nextUrl, { signal: entry.controller.signal });
        const length = Number(response.headers.get('content-length') ?? 0);
        const type = response.headers.get('content-type') ?? '';
        // Too big to hold in memory, unknown size, or not labelled as media
        // (Safari may refuse an unlabelled blob): stream it as before.
        if (!response.ok || !length || length > MAX_PRELOAD_BYTES || !/^(audio|video)\//i.test(type)) {
          entry.controller.abort();
          entry.status = 'skipped';
          return;
        }
        const blob = await response.blob();
        // Released (queue moved on) while downloading.
        if (preloadedAudioRef.current.get(nextUrl) !== entry) return;
        entry.objectUrl = URL.createObjectURL(blob);
        entry.status = 'ready';
      } catch {
        // Network hiccup: forget it so the next prime can try again.
        if (preloadedAudioRef.current.get(nextUrl) === entry) {
          preloadedAudioRef.current.delete(nextUrl);
        }
      }
    })();
  }

  function releasePreloadsExcept(keep: (string | null)[]) {
    const map = preloadedAudioRef.current;
    Array.from(map.keys()).forEach(url => {
      if (keep.includes(url)) return;
      const entry = map.get(url);
      entry?.controller.abort();
      if (entry?.objectUrl) URL.revokeObjectURL(entry.objectUrl);
      map.delete(url);
    });
  }

  // What to put in audio.src for a track: its preloaded blob if ready,
  // otherwise the network URL.
  function playableSrcFor(networkUrl: string) {
    const entry = preloadedAudioRef.current.get(networkUrl);
    return entry?.status === 'ready' && entry.objectUrl ? entry.objectUrl : networkUrl;
  }

  // Point the player at a track. Every src change goes through here so the
  // recovery state always knows the real network URL behind a blob: src.
  function loadTrackSource(networkUrl: string, opts?: { preferNetwork?: boolean; resumeAt?: number | null }) {
    const audio = audioRef.current;
    if (!audio) return;
    clearStallWatch();
    currentNetworkUrlRef.current = networkUrl;
    pendingResumeAtRef.current = opts?.resumeAt ?? null;
    audio.src = opts?.preferNetwork ? networkUrl : playableSrcFor(networkUrl);
  }

  // --- Stall / error recovery -------------------------------------------
  // The element can get stuck loading (e.g. a cell handover mid-changeover)
  // without ever firing `ended`, so nothing advanced and the lock screen kept
  // "playing" with a moving clock. The watchdog checks for real progress.

  function clearStallWatch() {
    const watch = stallWatchRef.current;
    if (!watch) return;
    watch.timers.forEach(timer => window.clearTimeout(timer));
    stallWatchRef.current = null;
  }

  function armStallWatch() {
    const audio = audioRef.current;
    if (!audio || audio.paused || stallWatchRef.current) return;
    const armedAt = audio.currentTime;
    const stillStuck = () => {
      const el = audioRef.current;
      if (!el || el.paused || stallWatchRef.current?.armedAt !== armedAt) return false;
      return el.currentTime <= armedAt + 0.25;
    };
    const timers = [
      window.setTimeout(() => {
        // Stop the lock-screen clock running over silence.
        if (stillStuck()) setMediaPlaybackState('paused');
      }, STALL_REPORT_MS),
      window.setTimeout(() => {
        if (stillStuck()) {
          stallWatchRef.current = null;
          reloadCurrentTrack();
        } else {
          clearStallWatch();
        }
      }, STALL_RECOVER_MS),
    ];
    stallWatchRef.current = { timers, armedAt };
  }

  // Reload the current track from the network at the position it stopped.
  // After MAX_RECOVERY_ATTEMPTS, move on to the next track instead of sitting
  // silent.
  function reloadCurrentTrack() {
    const audio = audioRef.current;
    const networkUrl = currentNetworkUrlRef.current;
    if (!audio || !networkUrl) return;

    if (recoveryAttemptsRef.current >= MAX_RECOVERY_ATTEMPTS) {
      recoveryAttemptsRef.current = 0;
      console.error('Dashboard playback: track failed to recover, skipping');
      if (!moveToIndex(queueIndexRef.current + 1)) stopPlayback();
      return;
    }

    recoveryAttemptsRef.current += 1;
    const resumeAt = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    loadTrackSource(networkUrl, { preferNetwork: true, resumeAt });
    audio.play().catch(error => {
      console.error('Dashboard playback recovery error:', error);
    });
  }

  // Play from the mini player / lock screen / car: resume normally, but if
  // the element is errored or stuck, reload instead of calling play() on a
  // dead element (which previously did nothing until a page reload).
  function resumeOrRecover() {
    const audio = audioRef.current;
    if (!audio) return;
    // Errored, or holding no playable data (stalled load, or iOS dropped the
    // buffer): reload at the current position rather than play() a dead element.
    const stuck = !!audio.error || audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA;
    if (stuck && currentNetworkUrlRef.current) {
      recoveryAttemptsRef.current = 0;
      reloadCurrentTrack();
    } else {
      audio.play().catch(() => {});
    }
    setIsPlaying(true);
    setMediaPlaybackState('playing');
  }

  function stopPlayback() {
    clearStallWatch();
    setIsPlaying(false);
    setPlayingId(null);
    setMediaPlaybackState('none');
  }

  function handleAudioError() {
    const audio = audioRef.current;
    if (!audio?.error) return;
    console.error('Dashboard audio element error:', audio.error.code, audio.error.message);
    reloadCurrentTrack();
  }

  // Resolve audio URLs for every upcoming track once, in play order, so no
  // track change ever waits on the network. Runs in the background while the
  // current track plays; primes the next track's bytes as soon as its URL lands.
  async function hydrateUpcomingUrls() {
    const startIdx = queueIndexRef.current + 1;
    for (let i = startIdx; i < queueRef.current.length; i++) {
      const track = queueRef.current[i];
      if (!track || track.latestVersionAudioUrl || !track.latestVersionId) {
        if (i === queueIndexRef.current + 1) primeNextPreload();
        continue;
      }
      // resolveLatestVersionAudioUrl updates queueRef/sourceQueueRef in place.
      await resolveLatestVersionAudioUrl(track, { silent: true });
      if (i === queueIndexRef.current + 1) primeNextPreload();
    }
  }

  async function playSong(song: Song, queue: Song[]) {
    if (!song.latestVersionId || !audioRef.current) return;

    // Seed the queue before the first render so the mini player mounts with
    // playingId and its safe area can be measured immediately.
    sourceQueueRef.current = queue;
    queueRef.current = queue;

    // Set playingId immediately so artwork shows loading state on first tap.
    setPlayingId(song.id);

    const audioUrl = await resolveLatestVersionAudioUrl(song);
    if (!audioUrl || !audioRef.current) {
      setPlayingId(null); // revert on failure
      return;
    }

    // Only the tapped track needs its URL to start playing now. The rest of the
    // queue is hydrated in the background (below) so auto-advance never blocks.
    const hydratedSource = queue.map(item => (
      item.id === song.id ? { ...item, latestVersionAudioUrl: audioUrl } : item
    ));
    sourceQueueRef.current = hydratedSource;
    const playbackQueue = shuffleEnabledRef.current
      ? buildShuffledQueue(hydratedSource, song.id)
      : hydratedSource;
    queueRef.current = playbackQueue;
    const hydratedSong = playbackQueue.find(item => item.id === song.id) ?? { ...song, latestVersionAudioUrl: audioUrl };
    const idx = playbackQueue.findIndex(item => item.id === song.id);

    // Keep the ref in sync with state so Media Session next/prev (lock screen)
    // read the correct current index, not a stale one from the last auto-advance.
    queueIndexRef.current = idx >= 0 ? idx : 0;
    setQueueIndex(idx >= 0 ? idx : 0);
    setPlayingId(song.id);
    setIsPlaying(true);
    setPlayerCurrentTime(0);
    recoveryAttemptsRef.current = 0;
    loadTrackSource(audioUrl);
    audioRef.current.play().catch(error => {
      console.error('Dashboard playback error:', error);
      window.alert(getDashboardAudioError());
    });
    setMediaSession(hydratedSong);

    // Background: resolve every upcoming track's URL and warm the next track's
    // bytes, so end-of-track advance can happen synchronously with no network.
    void hydrateUpcomingUrls();
  }

  // Switch to an already-resolved track. Deliberately free of any `await`
  // before audio.play(): mobile browsers only allow starting a new source while
  // the screen is locked when play() runs in the SAME task as the `ended` event
  // or a Media Session action. An awaited fetch here is exactly what used to
  // break background auto-advance (track ended and never moved on).
  function startResolvedTrack(idx: number, audioUrl: string) {
    const track = queueRef.current[idx];
    if (!track || !audioRef.current) return;

    const hydrated = { ...track, latestVersionAudioUrl: audioUrl };
    queueRef.current = queueRef.current.map((item, index) => index === idx ? hydrated : item);
    sourceQueueRef.current = sourceQueueRef.current.map(item => (
      item.id === hydrated.id ? hydrated : item
    ));
    queueIndexRef.current = idx;
    setQueueIndex(idx);
    setPlayingId(track.id);
    setIsPlaying(true);
    setPlayerCurrentTime(0);
    recoveryAttemptsRef.current = 0;
    // Uses the preloaded blob when ready: no network at the changeover.
    loadTrackSource(audioUrl);
    audioRef.current.play().catch(error => {
      console.error('Dashboard playback error:', error);
    });
    setMediaSession(hydrated);

    // Warm the following track's bytes and keep resolving the rest of the queue.
    primeNextPreload();
    void hydrateUpcomingUrls();
  }

  // Move to a queue index. Takes the synchronous path when the URL is already
  // resolved (the common case, thanks to background hydration) so lock-screen /
  // car controls and end-of-track advance work while backgrounded. Only falls
  // back to an async resolve when the URL isn't ready yet (foreground only).
  function moveToIndex(idx: number): boolean {
    if (idx < 0 || idx >= queueRef.current.length) return false;

    const preresolved = queueRef.current[idx]?.latestVersionAudioUrl;
    if (preresolved) {
      startResolvedTrack(idx, preresolved);
      return true;
    }

    void (async () => {
      const track = queueRef.current[idx];
      if (!track) return;
      const audioUrl = await resolveLatestVersionAudioUrl(track);
      if (audioUrl) startResolvedTrack(idx, audioUrl);
    })();
    return true;
  }

  function handlePlayerEnded() {
    const nextIdx = queueIndexRef.current + 1;
    if (nextIdx < queueRef.current.length) {
      moveToIndex(nextIdx);
      return;
    }

    stopPlayback();
  }

  function skipTrack(direction: 'prev' | 'next') {
    const targetIdx = direction === 'next' ? queueIndexRef.current + 1 : queueIndexRef.current - 1;
    moveToIndex(targetIdx);
  }

  function togglePlayPause() {
    const audio = audioRef.current;
    if (!audio) return;

    // Decide from the element's real state, not React state (which can drift
    // when playback stalls). Pause always pauses; play goes through recovery.
    if (!audio.paused && !audio.error) {
      audio.pause();
      setIsPlaying(false);
      setMediaPlaybackState('paused');
    } else {
      resumeOrRecover();
    }
  }

  function toggleShuffle() {
    if (!playingId) return;

    const nextEnabled = !shuffleEnabledRef.current;
    const sourceQueue = sourceQueueRef.current.length > 0
      ? sourceQueueRef.current
      : queueRef.current;
    const nextQueue = nextEnabled
      ? buildShuffledQueue(sourceQueue, playingId)
      : sourceQueue;
    const nextIndex = Math.max(0, nextQueue.findIndex(song => song.id === playingId));

    queueRef.current = nextQueue;
    queueIndexRef.current = nextIndex;
    shuffleEnabledRef.current = nextEnabled;
    setQueueIndex(nextIndex);
    setShuffleEnabled(nextEnabled);
    // "Next" changed: preload the new upcoming track instead.
    primeNextPreload();
  }

  function handleArtworkPlayClick(event: React.MouseEvent<HTMLDivElement>, song: Song, queue: Song[]) {
    if (!song.latestVersionId) return;

    event.stopPropagation();

    if (playingId === song.id) {
      togglePlayPause();
      return;
    }

    void playSong(song, queue);
  }

  function handleCardClick(e: React.MouseEvent, song: Song) {
    // Don't navigate if clicking an action button or if renaming
    if ((e.target as HTMLElement).closest('button, select, option, input, label') || editingId === song.id) return;
    openSongContext(song);
  }

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  const filteredActions = actions.filter(a => {
    if (actionFilter === 'all') return true;
    if (actionFilter === 'open') return isOpenAction(a.status);
    if (actionFilter === 'assigned_to_me') {
      return a.assigned_to_user_id === viewerKey && isOpenAction(a.status);
    }
    return a.status === actionFilter;
  });

  const actionCounts = actions.reduce<Record<ActionStatus, number>>((acc, action) => {
    acc[action.status] += 1;
    return acc;
  }, { open: 0, in_progress: 0, done: 0 });

  const activeActionCount = actions.filter(a => isOpenAction(a.status)).length;
  const emptyActionMessage = actionFilter === 'all'
    ? 'No actions yet. Mark a comment as an action when something needs following up.'
    : actionFilter === 'assigned_to_me'
      ? 'Nothing is assigned to you right now.'
      : `No ${actionFilter.replace('_', ' ')} actions right now`;

  const sortedActionGroups = Object.entries(filteredActions.reduce<Record<string, Action[]>>((acc, action) => {
    const key = action.songTitle ?? 'Unknown';
    if (!acc[key]) acc[key] = [];
    acc[key].push(action);
    return acc;
  }, {})).sort(([left], [right]) => left.localeCompare(right));

  const myAssignedActionCount = actions.filter(action => (
    action.assigned_to_user_id === viewerKey &&
    isOpenAction(action.status)
  )).length;

  const actionFilterOptions: Array<{ value: 'all' | 'open' | 'assigned_to_me' | Action['status']; label: string; count: number }> = [
    { value: 'all', label: 'All', count: actions.length },
    { value: 'open', label: 'Open', count: activeActionCount },
    { value: 'assigned_to_me', label: 'Assigned to me', count: myAssignedActionCount },
    { value: 'in_progress', label: 'In progress', count: actionCounts.in_progress },
    { value: 'done', label: 'Done', count: actionCounts.done },
  ];

  const getActionToggleClass = (status: Action['status']) => {
    if (status === 'in_progress') return styles.actionToggleApproved;
    if (status === 'done') return styles.actionToggleDone;
    return '';
  };

  const getActionStatusClass = (status: Action['status']) => {
    if (status === 'in_progress') return styles.actionStatusApproved;
    if (status === 'done') return styles.actionStatusDone;
    return styles.actionStatusPending;
  };

  const getActionToggleTitle = (status: Action['status']) => {
    if (status === 'open') return 'Move to in progress';
    if (status === 'in_progress') return 'Mark done';
    return 'Reopen action';
  };

  const renderActionGlyph = (status: Action['status']) => {
    if (status === 'done') {
      return (
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
          <path d="M1.5 4l2 2 3-3" stroke="white" strokeWidth="1.1" strokeLinecap="round"/>
        </svg>
      );
    }

    if (status === 'in_progress') {
      return <span className={styles.actionApprovedDot} />;
    }

    return null;
  };

  const currentWorkspaceName = workspaceName || 'this workspace';
  const currentWorkspaceRole = membershipRole ? `${membershipRole[0].toUpperCase()}${membershipRole.slice(1)}` : null;
  const canDeleteSongs = membershipRole === 'owner';
  const hasSongs = songs.length > 0;
  const songEmptyTitle = `No songs in ${currentWorkspaceName} yet`;
  const songEmptyMessage = membershipRole === 'member'
    ? 'This is the active workspace. If you expected a different song library, open the workspace switcher and choose another workspace.'
    : 'Create the first song here and the review flow will build from this workspace.';
  const filteredEmptyMessage = `Try another status or switch back to all songs in ${currentWorkspaceName}.`;
  const filteredSongs = songs.filter(song => {
    if (songFilter === 'all') return true;
    if (songFilter === 'needs_attention') return song.needsAttention;
    if (songFilter === 'assigned_to_me') return song.assignedToMeCount > 0;
    return song.status === songFilter;
  });

  const sortedSongs = [...filteredSongs].sort((left, right) => {
    if (songSort === 'title') {
      return left.title.localeCompare(right.title);
    }

    if (songSort === 'upload') {
      const uploadDiff = getComparableTime(right.latestVersionCreatedAt) - getComparableTime(left.latestVersionCreatedAt);
      if (uploadDiff !== 0) return uploadDiff;
      return left.title.localeCompare(right.title);
    }

    if (left.hasNewActivity !== right.hasNewActivity) {
      return left.hasNewActivity ? -1 : 1;
    }

    const activityDiff = getComparableTime(right.latestActivityAt) - getComparableTime(left.latestActivityAt);
    if (activityDiff !== 0) return activityDiff;
    return left.title.localeCompare(right.title);
  });
  const hasFilteredSongs = sortedSongs.length > 0;

  const songStatusCounts = songs.reduce<Record<SongStatus, number>>((acc, song) => {
    acc[song.status] += 1;
    return acc;
  }, {
    writing: 0,
    in_progress: 0,
    mixing: 0,
    mastering: 0,
    finished: 0,
  });

  const songFilterOptions: Array<{ value: 'all' | 'needs_attention' | 'assigned_to_me' | SongStatus; label: string; count: number }> = [
    { value: 'all', label: 'All songs', count: songs.length },
    { value: 'needs_attention', label: 'Needs attention', count: songs.filter(song => song.needsAttention).length },
    { value: 'assigned_to_me', label: 'Assigned to me', count: songs.filter(song => song.assignedToMeCount > 0).length },
    ...SONG_STATUS_VALUES.map(status => ({
      value: status,
      label: getSongStatusLabel(status),
      count: songStatusCounts[status],
    })),
  ];

  const getSongStatusClass = (status: SongStatus) => {
    if (status === 'finished') return styles.songStatusFinished;
    if (status === 'mastering') return styles.songStatusMastering;
    if (status === 'mixing') return styles.songStatusMixing;
    if (status === 'writing') return styles.songStatusWriting;
    return styles.songStatusInProgress;
  };

  const renderInteractivePill = (
    key: string,
    label: string,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
  ) => (
    <button
      key={key}
      type="button"
      className={styles.interactivePill}
      onClick={onClick}
    >
      <span className={styles.interactivePillLabel}>{label}</span>
      <svg
        className={styles.interactivePillIcon}
        width="10"
        height="10"
        viewBox="0 0 10 10"
        fill="none"
        aria-hidden="true"
      >
        <path d="M3 2.25 6.25 5 3 7.75" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  const renderSongManagementActions = (
    song: Song,
    infoOpen: boolean,
    isListView: boolean,
    controlsId: string,
  ) => (
    <div className={styles.cardActions}>
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.iconBtnInfo} ${styles.desktopSongAction} ${infoOpen ? styles.iconBtnActive : ''}`}
        title={infoOpen ? 'Hide info' : 'Show info'}
        aria-label={infoOpen ? `Hide info for ${song.title}` : `Show info for ${song.title}`}
        aria-expanded={infoOpen}
        aria-controls={controlsId}
        onClick={event => handleSongInfoClick(event, song.id, isListView)}
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
          <circle cx="5.5" cy="5.5" r="4.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5.5 5v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="5.5" cy="3.2" r="0.6" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        className={styles.mobileEditButton}
        title="Edit song"
        aria-label={`Edit ${song.title}`}
        aria-haspopup="dialog"
        aria-controls="dashboard-song-sheet"
        aria-expanded={sheetSongId === song.id}
        onClick={event => handleSongInfoClick(event, song.id, isListView)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M10.8 2.2l3 3-8.4 8.4H2.2v-3.2l8.6-8.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="m9.5 3.5 3 3" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.desktopSongAction}`}
        title="Rename"
        aria-label={`Rename ${song.title}`}
        onClick={event => {
          event.stopPropagation();
          setEditingId(song.id);
          setEditTitle(song.title);
        }}
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
          <path d="M7.5 1.5l2 2-6 6H1.5v-2l6-6z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.desktopSongAction}`}
        title="Upload cover art"
        aria-label={`Change cover image for ${song.title}`}
        onClick={event => {
          event.stopPropagation();
          coverUploadTargetId.current = song.id;
          coverInputRef.current?.click();
        }}
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
          <rect x="1" y="2" width="9" height="7" rx="1" stroke="currentColor" strokeWidth="1" />
          <circle cx="3.5" cy="4.5" r="1" fill="currentColor" />
          <path d="M1 8l3-3 2 2 2-2 2 3" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      </button>
      {canDeleteSongs && (
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.desktopSongAction}`}
          title="Delete"
          aria-label={`Delete ${song.title}`}
          onClick={event => {
            event.stopPropagation();
            setDeletingId(song.id);
          }}
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
            <path d="M2 3h7M4 3V2h3v1M4.5 5v3M6.5 5v3M3 3l.5 6h4l.5-6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );

  const sheetSong = sheetSongId ? songs.find(song => song.id === sheetSongId) ?? null : null;
  const sheetActivitySummary = sheetSong?.activityFeed[0] ?? null;
  const sheetActivitySnippet = sheetActivitySummary?.detail ?? sheetActivitySummary?.summary ?? null;
  const sheetVersionText = sheetSong
    ? (
      sheetSong.latestVersionLabel
        ? sheetSong.latestVersionLabel
        : sheetSong.latestVersionNumber
          ? `v${sheetSong.latestVersionNumber}`
          : 'No audio yet'
    )
    : 'No audio yet';
  return (
    <AppShell
      label={identity || 'User'}
      plan={workspacePlan}
      workspaceName={workspaceName}
      workspaceImageUrl={workspaceImageUrl}
      membershipRole={membershipRole}
      avatarUrl={avatarUrl}
      onSignOut={handleSignOut}
    >
      <div className={`${styles.page} ${playingId ? styles.pageWithPlayer : ''}`}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.workspaceHeader} aria-label={`Current workspace: ${currentWorkspaceName}`}>
            <span className={styles.logoDot} />
            <div className={styles.workspaceHeaderText}>
              <span className={styles.workspaceEyebrow}>Workspace</span>
              <span className={styles.workspaceName}>{currentWorkspaceName}</span>
            </div>
            {currentWorkspaceRole && (
              <span className={styles.workspaceRolePill}>{currentWorkspaceRole}</span>
            )}
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.avatar} title={identity || 'User'} aria-label={identity || 'User'}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="" />
            ) : (
              identity?.[0]?.toUpperCase() || 'U'
            )}
          </div>
          {isPlanAtLeast(workspacePlan, 'pro') && (
            <span className={styles.planBadge} title={`${getPlanDisplayName(workspacePlan)} plan`}>{getPlanDisplayName(workspacePlan)}</span>
          )}
        </div>
      </header>

      {bootstrapError && (
        <div style={{ margin: '0 24px 12px', padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(229, 62, 62, 0.14)', color: '#fecaca', fontSize: 13 }}>
          {bootstrapError}
        </div>
      )}

      {billingError && (
        <div style={{ margin: '0 24px 12px', padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(229, 62, 62, 0.14)', color: '#fecaca', fontSize: 13 }}>
          {billingError}
        </div>
      )}

      <StorageUsageNotice
        workspaceId={workspaceId}
        isOwner={membershipRole === 'owner'}
        plan={workspacePlan}
        storageBytesUsed={storageBytesUsed}
      />

      {/* Mobile tabs */}
      <div className={styles.mobileTabs}>
        <button
          className={`${styles.mobileTab} ${mobileTab === 'songs' ? styles.mobileTabActive : ''}`}
          onClick={() => setMobileTab('songs')}
        >
          Songs
        </button>
        <button
          className={`${styles.mobileTab} ${mobileTab === 'actions' ? styles.mobileTabActive : ''}`}
          onClick={() => setMobileTab('actions')}
        >
          Actions
          {activeActionCount > 0 && <span className={styles.tabBadge}>{activeActionCount}</span>}
        </button>
      </div>

      <div className={styles.body}>
        {/* Songs panel */}
        <div className={`${styles.songsPanel} ${mobileTab === 'actions' ? styles.hideMobile : ''}`}>
          <div className={styles.panelHeader}>
            <span className={styles.panelLabel}>Songs</span>
            <div className={styles.headerRight}>
              <div className={styles.mobileSongFilter}>
                <label className={styles.visuallyHidden} htmlFor="song-filter-mobile">
                  Filter songs
                </label>
                <select
                  id="song-filter-mobile"
                  className={`${styles.sortSelect} ${styles.mobileSongFilterSelect}`}
                  value={songFilter}
                  onChange={e => setSongFilter(e.target.value as typeof songFilter)}
                >
                  {songFilterOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label} · {option.count}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.sortControl}>
                <label className={styles.sortLabel} htmlFor="song-sort">
                  Sort
                </label>
                <select
                  id="song-sort"
                  className={styles.sortSelect}
                  value={songSort}
                  onChange={e => setSongSort(e.target.value as 'activity' | 'upload' | 'title')}
                >
                  <option value="activity">Recent activity</option>
                  <option value="upload">Latest upload</option>
                  <option value="title">Title</option>
                </select>
              </div>
              {/* View toggle — desktop only */}
              <div className={styles.viewToggle}>
                <button
                  className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                    <rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                    <rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                    <rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                  </svg>
                </button>
                <button
                  className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List view"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <rect x="1" y="1" width="3" height="3" rx="0.5" fill="currentColor"/>
                    <rect x="6" y="2" width="7" height="1.5" rx="0.75" fill="currentColor"/>
                    <rect x="1" y="5.75" width="3" height="3" rx="0.5" fill="currentColor"/>
                    <rect x="6" y="6.75" width="7" height="1.5" rx="0.75" fill="currentColor"/>
                    <rect x="1" y="10.5" width="3" height="3" rx="0.5" fill="currentColor"/>
                    <rect x="6" y="11.5" width="7" height="1.5" rx="0.75" fill="currentColor"/>
                  </svg>
                </button>
              </div>
              <button
                className={styles.newBtn}
                aria-label="New song"
                onClick={() => router.push('/upload')}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <span className={styles.newBtnLabel}>New song</span>
              </button>
            </div>
          </div>

          <div className={`${styles.filterRow} ${styles.songFilterRow}`}>
            {songFilterOptions.map(option => (
              <button
                key={option.value}
                className={`${styles.filterPill} ${songFilter === option.value ? styles.filterPillActive : ''}`}
                onClick={() => setSongFilter(option.value)}
              >
                {option.label}
                <span className={styles.filterCount}>{option.count}</span>
              </button>
            ))}
          </div>

          {/* Keep loaded cards mounted during background refreshes. */}
          {loading && !hasSongs ? (
            <p className={styles.emptyState}>Loading your songs and actions…</p>
          ) : hasSongs ? (
            hasFilteredSongs ? (
            <div className={`${styles.songsGrid} ${viewMode === 'list' ? styles.songsGridList : ''}`}>
              {sortedSongs.map(song => {
                const isInfoOpen = expandedCardId === song.id;
                const isOverlayOpen = openOverlayId === song.id;
                const latestVersionText = song.latestVersionLabel
                  ? song.latestVersionLabel
                  : song.latestVersionNumber
                    ? `v${song.latestVersionNumber}`
                    : 'No audio yet';
                const latestVersionTag = song.latestVersionNumber ? `v${song.latestVersionNumber}` : 'No audio yet';
                const activitySummary = song.activityFeed[0] ?? null;
                const activitySnippet = activitySummary?.detail ?? activitySummary?.summary ?? null;
                const showMetaPill = song.unresolvedActionCount > 0;
                const attentionClass = songNeedsAttention(song) ? styles.cardAttention : '';
                const isListView = viewMode === 'list';

                return (
                <div
                  key={song.id}
                  className={`${styles.card} ${isListView ? styles.desktopListCard : styles.desktopGridCard} ${attentionClass} ${fadingSongIds.includes(song.id) ? styles.cardDeleting : ''} ${isInfoOpen ? styles.cardInfoExpanded : ''}`}
                  onClick={e => {
                    if (!isListView && isOverlayOpen) {
                      setOpenOverlayId(null);
                      return;
                    }
                    handleCardClick(e, song);
                  }}
                >
                  {isListView ? (
                    <>
                      <div className={styles.desktopListCardRow}>
                        <div
                          className={styles.cardThumb}
                          onClick={event => handleArtworkPlayClick(event, song, sortedSongs)}
                          title={song.latestVersionId ? (playingId === song.id && isPlaying ? 'Pause' : 'Play') : undefined}
                        >
                          {song.imageUploading ? (
                            <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(13,9,20,0.7)',borderRadius:8}}>
                              <div style={{width:18,height:18,border:'2px solid #ff1493',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.7s linear infinite'}} />
                            </div>
                          ) : song.image_url ? (
                            <img
                              src={song.image_url}
                              alt={song.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          ) : (
                            <div className={styles.thumbPlaceholder}>
                              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <circle cx="9" cy="9" r="5" stroke="rgba(255,20,147,0.4)" strokeWidth="1.4"/>
                                <circle cx="9" cy="9" r="2" fill="rgba(255,20,147,0.4)"/>
                              </svg>
                            </div>
                          )}
                          {song.latestVersionId && (
                            <button
                              type="button"
                              className={`${styles.thumbPlayBtn} ${playingId === song.id ? styles.thumbPlayBtnActive : ''}`}
                              onClick={event => {
                                event.stopPropagation();
                                if (playingId === song.id) {
                                  togglePlayPause();
                                } else {
                                  void playSong(song, sortedSongs);
                                }
                              }}
                              title={playingId === song.id && isPlaying ? 'Pause' : 'Play'}
                            >
                              {playingId === song.id && isPlaying ? (
                                <svg width="10" height="12" viewBox="0 0 10 12" fill="white">
                                  <rect x="0" y="0" width="3.5" height="12" rx="1" />
                                  <rect x="6.5" y="0" width="3.5" height="12" rx="1" />
                                </svg>
                              ) : (
                                <svg width="10" height="12" viewBox="0 0 10 12" fill="white">
                                  <path d="M0 0l10 6-10 6z" />
                                </svg>
                              )}
                            </button>
                          )}
                          {playingId === song.id && (
                            <div className={styles.eqBars} style={{ opacity: isPlaying ? 1 : 0.4 }}>
                              <span className={styles.eqBar} style={{ animationDelay: '0s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                              <span className={styles.eqBar} style={{ animationDelay: '0.15s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                              <span className={styles.eqBar} style={{ animationDelay: '0.3s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                              <span className={styles.eqBar} style={{ animationDelay: '0.1s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                            </div>
                          )}
                        </div>

                        <div className={styles.cardBody}>
                          {editingId === song.id ? (
                            <input
                              className={styles.editInput}
                              value={editTitle}
                              autoFocus
                              onChange={e => setEditTitle(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') commitRename(song.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              onBlur={() => commitRename(song.id)}
                              onClick={e => e.stopPropagation()}
                            />
                          ) : (
                            <div className={styles.cardTitle}>{song.title}</div>
                          )}
                          <div className={styles.cardMetaPrimary}>
                            <span>{getSongStatusLabel(song.status)}</span>
                            <span className={styles.cardMetaSeparator}>·</span>
                            <span>{latestVersionTag}</span>
                            {song.latestVersionLabel && (
                              <>
                                <span className={styles.cardMetaSeparator}>·</span>
                                <span>{song.latestVersionLabel}</span>
                              </>
                            )}
                            {showMetaPill && (
                              <>
                                <span className={styles.cardMetaSeparator}>·</span>
                                <span className={styles.metaPill}>
                                  <span className={styles.metaPillDot} />
                                  {getMetaPillLabel(song)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {renderSongManagementActions(song, isInfoOpen, true, `song-info-${song.id}`)}
                      </div>

                      <div
                        id={`song-info-${song.id}`}
                        className={`${styles.cardExpandPanel} ${isInfoOpen ? styles.cardExpandVisible : ''}`}
                        onClick={e => e.stopPropagation()}
                      >
                        <div className={styles.expandGrid}>
                          <div className={styles.expandItem}>
                            <span className={styles.expandLabel}>Latest version</span>
                            <span className={styles.expandValue}>{latestVersionText}</span>
                          </div>
                          <div className={styles.expandItem}>
                            <span className={styles.expandLabel}>Last activity</span>
                            <span className={styles.expandValue}>{formatActivityTimestamp(song.latestActivityAt)}</span>
                          </div>
                          <div className={styles.expandItem}>
                            <span className={styles.expandLabel}>Comments</span>
                            <span className={styles.expandValue}>{song.commentCount}</span>
                          </div>
                          <div className={styles.expandItem}>
                            <span className={styles.expandLabel}>Open work</span>
                            <span className={styles.expandValue}>
                              {song.unresolvedActionCount > 0 ? `${song.unresolvedActionCount} actions` : 'None'}
                            </span>
                          </div>
                        </div>
                        <div className={styles.expandAssignRow}>
                          {song.assignedToMeCount > 0 && (
                            <button
                              type="button"
                              className={`${styles.expandAssignPill} ${styles.expandAssignPillMe}`}
                              onClick={event => {
                                event.stopPropagation();
                                openSongContext(song, {
                                  versionId: song.assignedContextVersionId,
                                  focus: 'actions',
                                  actionsTab: 'all_versions',
                                  actionFilter: 'assigned_to_me',
                                });
                              }}
                            >
                              {song.assignedToMeCount} assigned to me
                            </button>
                          )}
                          {song.awaitingResponse && (
                            <button
                              type="button"
                              className={styles.expandAssignPill}
                              onClick={event => {
                                event.stopPropagation();
                                openSongContext(song, {
                                  versionId: song.awaitingVersionId,
                                  focus: 'threads',
                                  threadId: song.awaitingThreadId,
                                });
                              }}
                            >
                              {getAwaitingResponseLabel(song.awaitingResponse) ?? 'Awaiting response'}
                            </button>
                          )}
                          <div className={styles.cardStatusControl}>
                            <label className={styles.cardStatusLabel} htmlFor={`song-status-${song.id}`}>
                              Stage
                            </label>
                            <select
                              id={`song-status-${song.id}`}
                              className={styles.cardStatusSelect}
                              value={song.status}
                              onClick={e => e.stopPropagation()}
                              onChange={e => {
                                e.stopPropagation();
                                void updateSongStatus(song.id, e.target.value as SongStatus);
                              }}
                            >
                              {SONG_STATUS_VALUES.map(status => (
                                <option key={status} value={status}>
                                  {getSongStatusLabel(status)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        {activitySnippet && (
                          <div className={styles.expandActivity}>{activitySnippet}</div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className={styles.cardThumb}
                        onClick={event => handleArtworkPlayClick(event, song, sortedSongs)}
                        title={song.latestVersionId ? (playingId === song.id && isPlaying ? 'Pause' : 'Play') : undefined}
                      >
                        {song.imageUploading ? (
                          <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(13,9,20,0.7)',borderRadius:8}}>
                            <div style={{width:18,height:18,border:'2px solid #ff1493',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.7s linear infinite'}} />
                          </div>
                        ) : song.image_url ? (
                          <img
                            src={song.image_url}
                            alt={song.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                        ) : (
                          <div className={styles.thumbPlaceholder}>
                            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                              <circle cx="9" cy="9" r="5" stroke="rgba(255,20,147,0.4)" strokeWidth="1.4"/>
                              <circle cx="9" cy="9" r="2" fill="rgba(255,20,147,0.4)"/>
                            </svg>
                          </div>
                        )}
                        {song.latestVersionId && (
                          <button
                            type="button"
                            className={`${styles.thumbPlayBtn} ${playingId === song.id ? styles.thumbPlayBtnActive : ''}`}
                            onClick={event => {
                              event.stopPropagation();
                              if (playingId === song.id) {
                                togglePlayPause();
                              } else {
                                void playSong(song, sortedSongs);
                              }
                            }}
                            title={playingId === song.id && isPlaying ? 'Pause' : 'Play'}
                          >
                            {playingId === song.id && isPlaying ? (
                              <svg width="10" height="12" viewBox="0 0 10 12" fill="white">
                                <rect x="0" y="0" width="3.5" height="12" rx="1" />
                                <rect x="6.5" y="0" width="3.5" height="12" rx="1" />
                              </svg>
                            ) : (
                              <svg width="10" height="12" viewBox="0 0 10 12" fill="white">
                                <path d="M0 0l10 6-10 6z" />
                              </svg>
                            )}
                          </button>
                        )}
                        {playingId === song.id && (
                          <div className={styles.eqBars} style={{ opacity: isPlaying ? 1 : 0.4 }}>
                            <span className={styles.eqBar} style={{ animationDelay: '0s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                            <span className={styles.eqBar} style={{ animationDelay: '0.15s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                            <span className={styles.eqBar} style={{ animationDelay: '0.3s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                            <span className={styles.eqBar} style={{ animationDelay: '0.1s', animationPlayState: isPlaying ? 'running' : 'paused' }} />
                          </div>
                        )}
                        {song.hasNewActivity && (
                          <span className={styles.activityBadge}>New</span>
                        )}
                        <div
                          id={`song-overlay-${song.id}`}
                          className={`${styles.cardInfoOverlay} ${isOverlayOpen ? styles.cardInfoOverlayVisible : ''}`}
                          onClick={e => e.stopPropagation()}
                        >
                          <div className={styles.overlayGrid}>
                            <div className={styles.overlayItem}>
                              <span className={styles.overlayLabel}>Latest version</span>
                              <span className={styles.overlayValue}>{latestVersionText}</span>
                            </div>
                            <div className={styles.overlayItem}>
                              <span className={styles.overlayLabel}>Last activity</span>
                              <span className={styles.overlayValue}>{formatActivityTimestamp(song.latestActivityAt)}</span>
                            </div>
                            <div className={styles.overlayItem}>
                              <span className={styles.overlayLabel}>Comments</span>
                              <span className={styles.overlayValue}>{song.commentCount}</span>
                            </div>
                            <div className={styles.overlayItem}>
                              <span className={styles.overlayLabel}>Open work</span>
                              <span className={styles.overlayValue}>
                                {song.unresolvedActionCount > 0 ? `${song.unresolvedActionCount} actions` : 'None'}
                              </span>
                            </div>
                          </div>
                          {(song.assignedToMeCount > 0 || song.awaitingResponse) && (
                            <div className={styles.overlayAssignRow}>
                              {song.assignedToMeCount > 0 && (
                                <button
                                  type="button"
                                  className={`${styles.overlayPill} ${styles.overlayPillMe}`}
                                  onClick={event => {
                                    event.stopPropagation();
                                    openSongContext(song, {
                                      versionId: song.assignedContextVersionId,
                                      focus: 'actions',
                                      actionsTab: 'all_versions',
                                      actionFilter: 'assigned_to_me',
                                    });
                                  }}
                                >
                                  {song.assignedToMeCount} assigned to me
                                </button>
                              )}
                              {song.awaitingResponse && (
                                <button
                                  type="button"
                                  className={styles.overlayPill}
                                  onClick={event => {
                                    event.stopPropagation();
                                    openSongContext(song, {
                                      versionId: song.awaitingVersionId,
                                      focus: 'threads',
                                      threadId: song.awaitingThreadId,
                                    });
                                  }}
                                >
                                  {getAwaitingResponseLabel(song.awaitingResponse) ?? 'Awaiting response'}
                                </button>
                              )}
                            </div>
                          )}
                          <div className={styles.overlayStageRow}>
                            <span className={styles.overlayStageLabel}>Stage</span>
                            <span className={styles.overlayStageVal}>{getSongStatusLabel(song.status)}</span>
                          </div>
                          {activitySnippet && (
                            <div className={styles.overlayActivity}>{activitySnippet}</div>
                          )}
                        </div>
                      </div>

                      <div className={styles.cardBody}>
                        {editingId === song.id ? (
                          <input
                            className={styles.editInput}
                            value={editTitle}
                            autoFocus
                            onChange={e => setEditTitle(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') commitRename(song.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            onBlur={() => commitRename(song.id)}
                            onClick={e => e.stopPropagation()}
                          />
                        ) : (
                          <div className={styles.cardTitle}>{song.title}</div>
                        )}
                        <div className={styles.mobileInlineMeta}>
                          <span>{getSongStatusLabel(song.status)}</span>
                          <span className={styles.cardMetaSeparator}>·</span>
                          <span>{latestVersionTag}</span>
                          {showMetaPill && (
                            <>
                              <span className={styles.cardMetaSeparator}>·</span>
                              <span className={styles.metaPill}>
                                <span className={styles.metaPillDot} />
                                {getMetaPillLabel(song)}
                              </span>
                            </>
                          )}
                        </div>
                        <div className={styles.cardStatusRow}>
                          <select
                            id={`song-status-grid-${song.id}`}
                            className={styles.cardStatusSelect}
                            value={song.status}
                            onClick={e => e.stopPropagation()}
                            onChange={e => {
                              e.stopPropagation();
                              void updateSongStatus(song.id, e.target.value as SongStatus);
                            }}
                            aria-label="Change stage"
                          >
                            {SONG_STATUS_VALUES.map(status => (
                              <option key={status} value={status}>
                                {getSongStatusLabel(status)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className={styles.cardBodyDivider} />
                        <div className={styles.cardMetaRow}>
                          <span className={styles.cardMetaPrimary}>{song.latestVersionLabel || latestVersionTag}</span>
                          <span className={styles.cardMetaComments}>
                            {song.commentCount}
                            <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                              <path d="M3 3.5h8a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H6l-2.5 2V9.5H3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1Z" strokeLinejoin="round"/>
                            </svg>
                          </span>
                        </div>
                        {renderSongManagementActions(song, isOverlayOpen, false, `song-overlay-${song.id}`)}
                      </div>
                    </>
                  )}
                </div>
                );
              })}

              {/* Ghost add card */}
              <button type="button" className={styles.cardGhost} onClick={() => router.push('/upload')}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
                Add song
              </button>
            </div>
            ) : (
              <div className={styles.emptyStateCard}>
                <div className={styles.emptyStateTitle}>No songs match this filter</div>
                <p className={styles.emptyStateText}>{filteredEmptyMessage}</p>
              </div>
            )
          ) : (
            <div className={styles.emptyStateCard}>
              <div className={styles.emptyStateTitle}>{songEmptyTitle}</div>
              <p className={styles.emptyStateText}>{songEmptyMessage}</p>
              <button className={styles.emptyStateAction} onClick={() => router.push('/upload')}>
                Create your first song
              </button>
            </div>
          )}
        </div>

        {/* Actions panel */}
        <div className={`${styles.actionsPanel} ${mobileTab === 'songs' ? styles.hideMobile : ''}`}>
          <div className={styles.panelHeader}>
            <span className={styles.panelLabel}>Actions</span>
          </div>

          <div className={styles.filterRow}>
            {actionFilterOptions.map(option => (
              <button
                key={option.value}
                className={`${styles.filterPill} ${actionFilter === option.value ? styles.filterPillActive : ''}`}
                onClick={() => setActionFilter(option.value)}
              >
                {option.label}
                <span className={styles.filterCount}>{option.count}</span>
              </button>
            ))}
          </div>

          {filteredActions.length === 0 ? (
            <p className={styles.emptyState}>{emptyActionMessage}</p>
          ) : (
            sortedActionGroups.map(([songTitle, songActions]) => (
              <div key={songTitle} className={styles.actionGroup}>
                <div className={styles.groupLabel}>{songTitle}</div>
                {songActions.map(action => (
                  <div key={action.id} className={styles.actionRow}>
                    <button
                      className={`${styles.actionToggle} ${getActionToggleClass(action.status)}`}
                      onClick={() => toggleAction(action)}
                      title={getActionToggleTitle(action.status)}
                    >
                      {renderActionGlyph(action.status)}
                    </button>
                    <div className={styles.actionContent}>
                      <div className={`${styles.actionText} ${action.status === 'done' ? styles.actionTextDone : ''}`}>
                        {action.description}
                      </div>
                      <div className={styles.actionMeta}>
                        <span className={`${styles.actionStatus} ${getActionStatusClass(action.status)}`}>
                          {getActionStatusLabel(action.status)}
                        </span>
                        {action.assigned_to_name && (
                          <span className={styles.actionAssignee}>Assigned to {action.assigned_to_name}</span>
                        )}
                        {action.timestamp_seconds != null && (
                          <div className={styles.actionTimestamp}>@ {formatTime(action.timestamp_seconds)}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New song modal */}
      {showNewModal && (
        <div className={styles.modalOverlay} onClick={e => { if (e.target === e.currentTarget) setShowNewModal(false); }}>
          <div
            ref={newSongDialogRef}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-new-song-title"
            tabIndex={-1}
          >
            <h2 id="dashboard-new-song-title" className={styles.modalTitle}>New song</h2>
            <input
              className={styles.modalInput}
              placeholder="Song title"
              aria-label="Song title"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') createSong(); if (e.key === 'Escape') setShowNewModal(false); }}
            />
            <div className={styles.modalActions}>
              <button type="button" className={styles.modalCancel} onClick={() => { setShowNewModal(false); setNewTitle(''); }}>
                Cancel
              </button>
              <button type="button" className={styles.modalConfirm} onClick={createSong} disabled={creating || !newTitle.trim()}>
                {creating ? 'Creating…' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deletingId && (
        <div className={styles.modalOverlay} onClick={e => { if (e.target === e.currentTarget && deletingSongId !== deletingId) setDeletingId(null); }}>
          <div
            ref={deleteSongDialogRef}
            className={styles.modal}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="dashboard-delete-song-title"
            aria-describedby="dashboard-delete-song-description"
            tabIndex={-1}
          >
            <h2 id="dashboard-delete-song-title" className={styles.modalTitle}>Delete song?</h2>
            <p id="dashboard-delete-song-description" style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 20 }}>
              This will permanently delete the song, all versions, comments, and actions. This cannot be undone.
            </p>
            <div className={styles.modalActions}>
              <button type="button" className={styles.modalCancel} onClick={() => setDeletingId(null)} disabled={deletingSongId === deletingId}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.modalConfirm}
                style={{ background: '#e53e3e' }}
                onClick={() => deleteSong(deletingId)}
                disabled={deletingSongId === deletingId}
              >
                {deletingSongId === deletingId ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {acceptedInviteWorkspaceName && (
        <div className={styles.modalOverlay} onClick={e => { if (e.target === e.currentTarget) setAcceptedInviteWorkspaceName(null); }}>
          <div
            ref={inviteAcceptedDialogRef}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-invite-accepted-title"
            aria-describedby="dashboard-invite-accepted-description"
            tabIndex={-1}
          >
            <h2 id="dashboard-invite-accepted-title" className={styles.modalTitle}>You joined {acceptedInviteWorkspaceName}</h2>
            <p id="dashboard-invite-accepted-description" className={styles.modalCopy}>
              Congratulations, you are now part of {acceptedInviteWorkspaceName}. You can collaborate with the rest of your band in this workspace.
            </p>
            <div className={styles.modalActions}>
              <button type="button" className={styles.modalConfirm} onClick={() => setAcceptedInviteWorkspaceName(null)}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden cover art file input */}
      <input
        ref={coverInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={e => {
          const file = e.target.files?.[0];
          const id = coverUploadTargetId.current;
          if (file && id) uploadCoverArt(file, id);
          e.target.value = '';
        }}
      />

      <div
        className={`${styles.bsOverlay} ${sheetSongId ? styles.bsOverlayVisible : ''}`}
        onClick={event => {
          if (event.target === event.currentTarget) setSheetSongId(null);
        }}
      >
        <div
          id="dashboard-song-sheet"
          ref={songSheetDialogRef}
          className={`${styles.bottomSheet} ${playingId ? styles.bottomSheetWithPlayer : ''}`}
          role={sheetSongId ? 'dialog' : undefined}
          aria-modal={sheetSongId ? 'true' : undefined}
          aria-labelledby={sheetSongId ? 'dashboard-song-sheet-title' : undefined}
          tabIndex={sheetSongId ? -1 : undefined}
        >
          {sheetSong && (
            <>
              {/* Artwork — tap anywhere to close, or use the ✕ button */}
              <div
                className={styles.bsArtBlock}
                onClick={() => setSheetSongId(null)}
              >
                {sheetSong.image_url && (
                  <img
                    src={sheetSong.image_url}
                    alt={sheetSong.title}
                    className={styles.bsArtBlockImg}
                  />
                )}
                {/* ✕ button — visible affordance, stops propagation not needed since parent already closes */}
                <button
                  type="button"
                  className={styles.bsCloseBtn}
                  onClick={() => setSheetSongId(null)}
                  aria-label="Close"
                >
                  ✕
                </button>
                <button
                  type="button"
                  className={styles.bsArtworkCta}
                  onClick={event => {
                    event.stopPropagation();
                    setSheetSongId(null);
                    openSongContext(sheetSong);
                  }}
                >
                  Open song →
                </button>
              </div>
              {/* Title strip */}
              <div className={styles.bsHeader}>
                <div>
                  <p id="dashboard-song-sheet-title" className={styles.bsSongTitle}>{sheetSong.title}</p>
                  <p className={styles.bsSub}>
                    {getSongStatusLabel(sheetSong.status)}
                    {sheetSong.latestVersionNumber ? ` · v${sheetSong.latestVersionNumber}` : ''}
                    {sheetSong.latestVersionLabel ? ` · ${sheetSong.latestVersionLabel}` : ''}
                  </p>
                </div>
              </div>
              <div className={styles.bsBody}>
                <div className={styles.bsEditor}>
                  <label className={styles.bsEditorLabel} htmlFor="sheet-song-title">
                    Song title
                  </label>
                  <div className={styles.bsEditorRow}>
                    <input
                      id="sheet-song-title"
                      className={styles.bsEditorInput}
                      value={sheetEditTitle}
                      onChange={event => setSheetEditTitle(event.target.value)}
                      onKeyDown={event => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          void saveSheetTitle(sheetSong);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className={styles.bsSaveButton}
                      disabled={
                        sheetTitleSaving
                        || !sheetEditTitle.trim()
                        || sheetEditTitle.trim() === sheetSong.title
                      }
                      onClick={() => void saveSheetTitle(sheetSong)}
                    >
                      {sheetTitleSaving ? 'Saving…' : 'Save'}
                    </button>
                  </div>
                  <div className={styles.bsEditorActions}>
                    <button
                      type="button"
                      className={styles.bsSecondaryAction}
                      disabled={Boolean(sheetSong.imageUploading)}
                      onClick={() => {
                        coverUploadTargetId.current = sheetSong.id;
                        coverInputRef.current?.click();
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="1.5" y="3" width="13" height="10" stroke="currentColor" strokeWidth="1.2" />
                        <circle cx="5" cy="6.5" r="1.4" fill="currentColor" />
                        <path d="m2 12 4-4 2.8 2.7 2.3-2.3 3.4 3.4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                      </svg>
                      {sheetSong.imageUploading ? 'Uploading…' : 'Change cover image'}
                    </button>
                  </div>
                </div>
                <div className={styles.bsGrid}>
                  <div className={styles.bsItem}>
                    <span className={styles.bsItemLabel}>Last activity</span>
                    <span className={styles.bsItemValue}>{formatActivityTimestamp(sheetSong.latestActivityAt)}</span>
                  </div>
                  <div className={styles.bsItem}>
                    <span className={styles.bsItemLabel}>Comments</span>
                    <span className={styles.bsItemValue}>{sheetSong.commentCount}</span>
                  </div>
                  <div className={styles.bsItem}>
                    <span className={styles.bsItemLabel}>Open work</span>
                    <span className={styles.bsItemValue}>
                      {sheetSong.unresolvedActionCount > 0 ? `${sheetSong.unresolvedActionCount} actions` : 'None'}
                    </span>
                  </div>
                  <div className={styles.bsItem}>
                    <span className={styles.bsItemLabel}>Latest version</span>
                    <span className={styles.bsItemValue}>{sheetVersionText}</span>
                  </div>
                </div>
                <div className={styles.bsAssignRow}>
                  {sheetSong.assignedToMeCount > 0 && (
                    <button
                      type="button"
                      className={`${styles.bsPill} ${styles.bsPillMe} ${styles.bsPillBtn}`}
                      onClick={() => {
                        setSheetSongId(null);
                        openSongContext(sheetSong, {
                          versionId: sheetSong.assignedContextVersionId,
                          focus: 'actions',
                          actionsTab: 'all_versions',
                          actionFilter: 'assigned_to_me',
                        });
                      }}
                    >
                      {sheetSong.assignedToMeCount} assigned to me →
                    </button>
                  )}
                  {sheetSong.awaitingResponse && (
                    <button
                      type="button"
                      className={`${styles.bsPill} ${styles.bsPillBtn}`}
                      onClick={() => {
                        setSheetSongId(null);
                        openSongContext(sheetSong, {
                          versionId: sheetSong.awaitingVersionId,
                          focus: 'threads',
                          threadId: sheetSong.awaitingThreadId,
                        });
                      }}
                    >
                      {getAwaitingResponseLabel(sheetSong.awaitingResponse) ?? 'Awaiting response'} →
                    </button>
                  )}
                </div>
                <div className={styles.cardStatusControl}>
                  <label className={styles.cardStatusLabel} htmlFor="sheet-song-status">
                    Stage
                  </label>
                  <select
                    id="sheet-song-status"
                    className={styles.cardStatusSelect}
                    value={sheetSong.status}
                    onClick={event => event.stopPropagation()}
                    onChange={event => {
                      event.stopPropagation();
                      void updateSongStatus(sheetSong.id, event.target.value as SongStatus);
                    }}
                  >
                    {SONG_STATUS_VALUES.map(status => (
                      <option key={status} value={status}>
                        {getSongStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
                {sheetActivitySnippet && (
                  <div className={styles.bsActivitySnippet}>{sheetActivitySnippet}</div>
                )}
                {canDeleteSongs && (
                  <div className={styles.bsDangerZone}>
                    <div className={styles.bsDangerCopy}>
                      <span className={styles.bsDangerDescription}>
                        Permanently remove this song and all of its versions.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.bsDangerAction}
                      onClick={() => {
                        setSheetSongId(null);
                        setDeletingId(sheetSong.id);
                      }}
                    >
                      Delete song
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <audio
        ref={audioRef}
        loop={loopEnabled}
        onEnded={handlePlayerEnded}
        onLoadedMetadata={() => {
          const audio = audioRef.current;
          // After a recovery reload, pick up where the track stopped.
          const resumeAt = pendingResumeAtRef.current;
          pendingResumeAtRef.current = null;
          if (audio && resumeAt && Number.isFinite(audio.duration) && resumeAt < audio.duration) {
            audio.currentTime = resumeAt;
            // Restart the watchdog baseline from the resume point, so the jump
            // itself isn't mistaken for playback progress.
            if (stallWatchRef.current) {
              clearStallWatch();
              armStallWatch();
            }
          }
          setPlayerDuration(audio?.duration ?? 0);
          updatePositionState();
        }}
        onTimeUpdate={() => {
          setPlayerCurrentTime(audioRef.current?.currentTime ?? 0);
          updatePositionState();
        }}
        onDurationChange={() => {
          setPlayerDuration(audioRef.current?.duration ?? 0);
          updatePositionState();
        }}
        onPlay={() => setIsPlaying(true)}
        onPlaying={() => {
          // Real audio is flowing: clear any stall watch and report truthfully.
          clearStallWatch();
          setMediaPlaybackState('playing');
          updatePositionState();
        }}
        onWaiting={armStallWatch}
        onStalled={armStallWatch}
        onError={handleAudioError}
        onPause={() => {
          const audio = audioRef.current;
          // Ignore the transient pause some browsers dispatch while swapping
          // src mid-play (play() has already run by the time it arrives), and
          // the pause fired just before `ended` (handlePlayerEnded takes over),
          // so the car/lock screen doesn't flash "paused" at each changeover.
          if (!audio?.paused || audio.ended) return;
          clearStallWatch();
          setIsPlaying(false);
          setMediaPlaybackState('paused');
        }}
      />

      {playingId && (() => {
        const playingSong = queueRef.current.find(song => song.id === playingId);
        if (!playingSong) return null;

        const progressPercent = playerDuration > 0 ? (playerCurrentTime / playerDuration) * 100 : 0;

        return (
          <div ref={miniPlayerRef} className={styles.miniPlayer}>
            <div className={styles.miniPlayerRow}>
              <button
                type="button"
                className={styles.miniPlayerLeft}
                onClick={() => openSongContext(playingSong)}
                aria-label={`Open ${playingSong.title}`}
              >
                {playingSong.image_url ? (
                  <img src={playingSong.image_url} alt={playingSong.title} className={styles.miniPlayerArt} />
                ) : (
                  <span className={styles.miniPlayerArtPlaceholder} aria-hidden="true" />
                )}
                <span className={styles.miniPlayerInfo}>
                  <span className={styles.miniPlayerTitle}>{playingSong.title}</span>
                  <span className={styles.miniPlayerMeta}>
                    {queueIndex + 1} of {queueRef.current.length} in queue
                  </span>
                </span>
              </button>

              <div className={styles.miniPlayerTransport}>
                <div className={styles.miniPlayerControls}>
                  <button
                    type="button"
                    className={styles.miniPlayerBtn}
                    onClick={() => {
                      void skipTrack('prev');
                    }}
                    disabled={queueIndex === 0}
                    aria-label="Previous song"
                    title="Previous song"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M12 2L5 8l7 6V2z" fill="currentColor" />
                      <rect x="2" y="2" width="2" height="12" rx="1" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={styles.miniPlayerPlayBtn}
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                        <rect x="1" y="1" width="4.5" height="12" rx="1.5" fill="currentColor" />
                        <rect x="8.5" y="1" width="4.5" height="12" rx="1.5" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                        <path d="M2 1l11 6-11 6z" fill="currentColor" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    className={styles.miniPlayerBtn}
                    onClick={() => {
                      void skipTrack('next');
                    }}
                    disabled={queueIndex >= queueRef.current.length - 1}
                    aria-label="Next song"
                    title="Next song"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M4 2l7 6-7 6V2z" fill="currentColor" />
                      <rect x="12" y="2" width="2" height="12" rx="1" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={`${styles.miniPlayerBtn} ${styles.miniPlayerModeBtn} ${shuffleEnabled ? styles.miniPlayerModeBtnActive : ''}`}
                    onClick={toggleShuffle}
                    aria-label={shuffleEnabled ? 'Turn shuffle off' : 'Turn shuffle on'}
                    aria-pressed={shuffleEnabled}
                    title={shuffleEnabled ? 'Shuffle on' : 'Shuffle off'}
                  >
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M3 5h2.5c4.5 0 4.5 10 9 10H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="m14.5 12.5 2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M3 15h2.5c1.7 0 2.8-1.4 3.8-3.2M10.7 8.2C11.7 6.4 12.8 5 14.5 5H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="m14.5 2.5 2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={`${styles.miniPlayerBtn} ${styles.miniPlayerModeBtn} ${loopEnabled ? styles.miniPlayerModeBtnActive : ''}`}
                    onClick={() => setLoopEnabled(enabled => !enabled)}
                    aria-label={loopEnabled ? 'Turn loop off' : 'Loop current song'}
                    aria-pressed={loopEnabled}
                    title={loopEnabled ? 'Loop on' : 'Loop off'}
                  >
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M5 6h9.5L12 3.5M15 14H5.5L8 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M15 6c1.1 0 2 .9 2 2v1M5 14c-1.1 0-2-.9-2-2v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>

                <span className={`${styles.miniPlayerTime} ${styles.miniPlayerCurrentTime}`}>
                  {formatTime(playerCurrentTime)}
                </span>
                <div className={styles.miniPlayerTimeline}>
                  <div className={styles.miniPlayerProgress}>
                    <div className={styles.miniPlayerFill} style={{ width: `${progressPercent}%` }} />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={playerDuration || 100}
                    step={0.1}
                    value={playerCurrentTime}
                    className={styles.miniPlayerScrubber}
                    aria-label="Playback position"
                    onChange={event => {
                      const nextTime = parseFloat(event.target.value);
                      if (audioRef.current) {
                        audioRef.current.currentTime = nextTime;
                      }
                      setPlayerCurrentTime(nextTime);
                    }}
                  />
                </div>
                <span className={`${styles.miniPlayerTime} ${styles.miniPlayerDuration}`}>
                  {formatTime(playerDuration)}
                </span>
              </div>

              <button
                type="button"
                className={`${styles.miniPlayerBtn} ${styles.miniPlayerCloseBtn}`}
                onClick={() => {
                  setPlayingId(null);
                  setIsPlaying(false);
                  setPlayerCurrentTime(0);
                  setPlayerDuration(0);
                  audioRef.current?.pause();
                  if (audioRef.current) {
                    audioRef.current.src = '';
                  }
                  if ('mediaSession' in navigator) {
                    navigator.mediaSession.playbackState = 'none';
                  }
                }}
                aria-label="Close player"
                title="Close player"
              >
                <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>
        );
      })()}
      <UpgradeModal
        isOpen={upgradeModalType !== null}
        type={upgradeModalType ?? 'collaborators'}
        onClose={() => setUpgradeModalType(null)}
      />
      <UpgradeSuccessModal
        isOpen={showUpgradeSuccessModal}
        onClose={() => setShowUpgradeSuccessModal(false)}
        onPrimaryAction={() => {
          setShowUpgradeSuccessModal(false);
          router.push('/settings');
        }}
      />
      </div>
    </AppShell>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className={styles.loadingView}>Loading your dashboard…</div>}>
      <DashboardContent />
    </Suspense>
  );
}
