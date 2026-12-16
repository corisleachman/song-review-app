'use client';

import { resumeNativeAudio } from '@/lib/resumeNativeAudio';
import { artistNameFromWorkspace } from '@/lib/artistName';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { createPortal } from 'react-dom';
import { ActionStatus, getActionStatusLabel, getActionStatusToast, getNextActionStatus, isOpenAction } from '@/lib/actionWorkflow';
import { AIFF_UPLOAD_UNAVAILABLE_MESSAGE, AUDIO_UPLOAD_ACCEPT, validateAudioUploadMetadata } from '@/lib/audioUploadPolicy.mjs';
import { reportUploadDiagnostic, uploadAudioToSignedUrl } from '@/lib/signedAudioUpload.mjs';
import { createClient } from '@/lib/supabase';
import { formatTimestamp, getIdentity, clearAuth, clearIdentity } from '@/lib/auth';
import { useDialogFocus } from '@/lib/useDialogFocus';
import { getVersionDisplayLabel } from '@/lib/versionDisplay';
import Link from 'next/link';
import styles from './version.module.css';
import WorkspaceSwitcher from '@/components/WorkspaceSwitcher';
import AccountMenu from '@/components/AccountMenu';
import BetaBanner from '@/components/BetaBanner';
import UpgradeModal from '@/components/UpgradeModal';
import { PlanLimitError, getPlanLimitType, isPlanLimitError } from '@/lib/planEventsClient';
import VersionCommentsPanel from './VersionCommentsPanel';
import VersionPageSkeleton from './VersionPageSkeleton';
import SongHandoff, { type SongHandoffValue } from '@/components/SongHandoff';

interface Comment {
  id: string;
  author: string;
  author_user_id?: string | null;
  author_avatar_url?: string | null;
  body: string;
  created_at: string;
  delivery_status?: 'sending';
}

interface Thread {
  id: string;
  timestamp_seconds: number;
  created_by: string;
  created_at: string;
  comments: Comment[];
}

interface Action {
  id: string;
  description: string;
  status: ActionStatus;
  suggested_by: string;
  comment_id: string | null;
  timestamp_seconds: number | null;
  created_at: string;
  song_version_id?: string | null;
  song_version_label?: string | null;
  assigned_to_user_id: string | null;
  assigned_to_name: string | null;
  resolved_in_version_id: string | null;
  resolved_in_version_label?: string | null;
  comments?: {
    id: string;
    body: string;
    author: string;
    thread_id: string;
  } | null;
}

interface WorkspaceMember {
  userId: string;
  email: string | null;
  displayName: string;
  role: 'owner' | 'admin' | 'member';
}

interface Task {
  id: string;
  song_id: string;
  description: string;
  status: 'pending' | 'completed';
  sort_order: number;
  created_at: string;
}

interface Version {
  id: string;
  version_number: number;
  label: string | null;
  display_name?: string;
  notes?: string | null;
  file_path: string;
  audioUrl?: string | null;
  audioMissing?: boolean;
  file_name: string;
  created_by: string;
  created_at?: string;
  comment_thread_count?: number;
}

interface Song {
  id: string;
  title: string;
  image_url: string | null;
  is_public: boolean;
  public_comments_enabled: boolean;
}

interface VersionPagePayload {
  song: Song;
  version: Version;
  versions: Version[];
  identity?: BootstrapPayload['identity'];
  extras?: {
    threads?: Thread[];
    actions?: Action[];
    tasks?: Task[];
    members?: WorkspaceMember[];
    visualizerEnabled?: boolean;
    handoff?: SongHandoffValue;
  };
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
    workspaceSlug: string | null;
    membershipRole: 'owner' | 'member';
  };
}

type Rgb = {
  r: number;
  g: number;
  b: number;
};

const MARKER_COLORS = ['#C0392B', '#4ecdc4', '#45b7d1', '#D4C4B0', '#98d8c8', '#f7dc6f', '#8C7B6B'];
const DEFAULT_REACTIVE_PRIMARY: Rgb = { r: 255, g: 20, b: 147 };
const DEFAULT_REACTIVE_SECONDARY: Rgb = { r: 0, g: 212, b: 255 };
const INIT_REQUEST_TIMEOUT_MS = 12000;
const BOOTSTRAP_TIMEOUT_MS = 8000;

type ActionsTab = 'this_version' | 'all_versions';

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function mixColor(start: Rgb, end: Rgb, amount: number, alpha: number) {
  const r = Math.round(start.r + (end.r - start.r) * amount);
  const g = Math.round(start.g + (end.g - start.g) * amount);
  const b = Math.round(start.b + (end.b - start.b) * amount);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function brighten(color: Rgb, amount: number) {
  return {
    r: clamp(Math.round(color.r + (255 - color.r) * amount), 0, 255),
    g: clamp(Math.round(color.g + (255 - color.g) * amount), 0, 255),
    b: clamp(Math.round(color.b + (255 - color.b) * amount), 0, 255),
  };
}

function darken(color: Rgb, amount: number) {
  return {
    r: clamp(Math.round(color.r * (1 - amount)), 0, 255),
    g: clamp(Math.round(color.g * (1 - amount)), 0, 255),
    b: clamp(Math.round(color.b * (1 - amount)), 0, 255),
  };
}

function getUploadErrorMessage(value: unknown) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'message' in value && typeof value.message === 'string') {
    return value.message;
  }

  return 'Could not start the upload.';
}

async function extractPaletteFromImageUrl(url: string) {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const nextImage = new Image();
    nextImage.crossOrigin = 'anonymous';
    nextImage.onload = () => resolve(nextImage);
    nextImage.onerror = () => reject(new Error('Could not read artwork colors.'));
    nextImage.src = url;
  });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  if (!context) {
    throw new Error('Could not inspect artwork colors.');
  }

  const sampleWidth = 40;
  const sampleHeight = 40;
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  context.drawImage(image, 0, 0, sampleWidth, sampleHeight);

  const { data } = context.getImageData(0, 0, sampleWidth, sampleHeight);

  let strongR = 0;
  let strongG = 0;
  let strongB = 0;
  let strongWeight = 0;
  let softR = 0;
  let softG = 0;
  let softB = 0;
  let softWeight = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const alpha = data[i + 3] / 255;

    if (alpha < 0.5) continue;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const brightness = (r + g + b) / 3 / 255;
    const vividWeight = saturation * 0.8 + brightness * 0.2 + 0.1;
    const softWeightSample = (1 - saturation) * 0.35 + brightness * 0.65 + 0.1;

    strongR += r * vividWeight;
    strongG += g * vividWeight;
    strongB += b * vividWeight;
    strongWeight += vividWeight;

    softR += r * softWeightSample;
    softG += g * softWeightSample;
    softB += b * softWeightSample;
    softWeight += softWeightSample;
  }

  const base = strongWeight
    ? {
        r: Math.round(strongR / strongWeight),
        g: Math.round(strongG / strongWeight),
        b: Math.round(strongB / strongWeight),
      }
    : DEFAULT_REACTIVE_PRIMARY;

  const companionSeed = softWeight
    ? {
        r: Math.round(softR / softWeight),
        g: Math.round(softG / softWeight),
        b: Math.round(softB / softWeight),
      }
    : DEFAULT_REACTIVE_SECONDARY;

  return {
    primary: brighten(base, 0.08),
    secondary: brighten(companionSeed, 0.18),
    shadow: darken(base, 0.42),
  };
}

function formatVersionDate(value?: string) {
  if (!value) return null;

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getMissingAudioMessage() {
  return 'This version was created, but its audio file was not found in storage. Please upload the version again.';
}

function sortThreadsByTimestamp(items: Thread[]) {
  return [...items].sort((a, b) => a.timestamp_seconds - b.timestamp_seconds);
}

function logVersionInit(event: string, details?: Record<string, unknown>) {
  const payload = details ? ` ${JSON.stringify(details)}` : '';
  console.info(`[version-init] ${event}${payload}`);
}

class VersionPageRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'VersionPageRequestError';
    this.status = status;
  }
}

async function fetchJsonWithTimeout<T>(
  input: RequestInfo | URL,
  init: RequestInit,
  label: string,
  timeoutMs = INIT_REQUEST_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  const startedAt = Date.now();
  const timer = window.setTimeout(() => controller.abort(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);

  logVersionInit(`${label}:start`, typeof input === 'string' ? { url: input } : undefined);

  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    const payload = await response.json().catch(() => null);

    logVersionInit(`${label}:finish`, {
      ok: response.ok,
      status: response.status,
      elapsedMs: Date.now() - startedAt,
    });

    if (!response.ok) {
      const message = payload && typeof payload.error === 'string'
        ? payload.error
        : `${label} failed with status ${response.status}`;
      throw new VersionPageRequestError(message, response.status);
    }

    return payload as T;
  } catch (error) {
    logVersionInit(`${label}:error`, {
      elapsedMs: Date.now() - startedAt,
      message: error instanceof Error ? error.message : String(error),
    });
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

function validateAudioFile(file: File) {
  const validation = validateAudioUploadMetadata({
    fileName: file.name,
    fileSize: file.size,
    contentType: file.type,
  });

  if (validation.ok) return null;
  if (validation.reason === 'aiff_unavailable') return AIFF_UPLOAD_UNAVAILABLE_MESSAGE;

  if (validation.reason === 'unsupported_extension' || validation.reason === 'mime_mismatch') {
    return 'Choose an audio file such as MP3, WAV, M4A, AAC, FLAC, or OGG.';
  }

  if (validation.reason === 'invalid_size') return 'That audio file is empty.';

  if (validation.reason === 'too_large') {
    return 'Choose an audio file no larger than 50 MB.';
  }

  return null;
}

async function finalizeUploadedVersion(versionIdToFinalize: string) {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) {
      await new Promise(resolve => window.setTimeout(resolve, 450));
    }

    let response: Response;
    try {
      reportUploadDiagnostic('finalize_requested', { attempt });
      response = await fetch(`/api/versions/${versionIdToFinalize}/finalize`, {
        method: 'POST',
        headers: new URLSearchParams(window.location.search).get('uploadDebug') === '1'
          ? { 'X-Song-Room-Upload-Debug': '1' }
          : undefined,
      });
      reportUploadDiagnostic('finalize_response', { status: response.status });
    } catch (error) {
      reportUploadDiagnostic('finalize_network_error');
      lastError = error instanceof Error ? error : new Error('Could not finish the upload.');
      continue;
    }

    const payload = await response.json().catch(() => null);
    if (response.ok) return;

    const limitType = getPlanLimitType(payload);
    if (limitType) throw new PlanLimitError(limitType);

    const responseError = new Error(getUploadErrorMessage(payload?.error));
    if (response.status < 500 && response.status !== 409) {
      throw responseError;
    }
    lastError = responseError;
  }

  throw lastError ?? new Error('Could not finish the upload.');
}

async function verifyUploadedVersion(versionIdToVerify: string) {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) {
      await new Promise(resolve => window.setTimeout(resolve, 450));
    }

    try {
      const response = await fetch(`/api/versions/${versionIdToVerify}`, { cache: 'no-store' });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const message = payload && typeof payload.error === 'string'
          ? payload.error
          : `Version verification failed with status ${response.status}`;
        throw new Error(message);
      }

      if (payload?.version?.audioMissing || !payload?.version?.audioUrl) {
        throw new Error(getMissingAudioMessage());
      }

      return;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Could not verify the uploaded audio file.');
    }
  }

  throw lastError ?? new Error('Could not verify the uploaded audio file.');
}

// Pre-compute frequency + time-domain data from an AudioBuffer using OfflineAudioContext.
// Returns frames at ~24fps that can be played back in sync with currentTime.
// No live AudioContext involved — safe for iOS background audio.
async function precomputeFrequencyFrames(audioBuffer: AudioBuffer) {
  const fps = 24;
  const totalFrames = Math.ceil(audioBuffer.duration * fps);
  const fftSize = 2048;
  const freqBins = fftSize / 2;

  const freqFrames: Uint8Array[] = [];
  const timeFrames: Uint8Array[] = [];
  const chunkSize = 60;

  for (let chunkStart = 0; chunkStart < totalFrames; chunkStart += chunkSize) {
    const chunkEnd = Math.min(chunkStart + chunkSize, totalFrames);
    const chunkDuration = (chunkEnd - chunkStart) / fps;
    const startTime = chunkStart / fps;
    const sampleRate = audioBuffer.sampleRate;
    const frameSamples = Math.ceil(sampleRate / fps);
    const chunkSamples = (chunkEnd - chunkStart) * frameSamples;

    try {
      const offline = new OfflineAudioContext(
        audioBuffer.numberOfChannels,
        chunkSamples,
        sampleRate
      );

      const source = offline.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(offline.destination);
      source.start(0, startTime, chunkDuration);

      const rendered = await offline.startRendering();
      const channelData = rendered.getChannelData(0);

      for (let f = chunkStart; f < chunkEnd; f++) {
        const frameOffset = (f - chunkStart) * frameSamples;
        const slice = channelData.slice(frameOffset, frameOffset + fftSize);

        const timeFrame = new Uint8Array(fftSize);
        for (let i = 0; i < fftSize; i++) {
          timeFrame[i] = Math.round(((slice[i] ?? 0) + 1) * 127.5);
        }
        timeFrames.push(timeFrame);

        const freqFrame = new Uint8Array(freqBins);
        const bucketSize = Math.floor(fftSize / freqBins);
        for (let b = 0; b < freqBins; b++) {
          let energy = 0;
          for (let s = 0; s < bucketSize; s++) {
            const sample = slice[b * bucketSize + s] ?? 0;
            energy += sample * sample;
          }
          freqFrame[b] = Math.min(255, Math.round(Math.sqrt(energy / bucketSize) * 600));
        }
        freqFrames.push(freqFrame);
      }
    } catch {
      for (let f = chunkStart; f < chunkEnd; f++) {
        freqFrames.push(new Uint8Array(freqBins));
        timeFrames.push(new Uint8Array(fftSize).fill(128));
      }
    }

    await new Promise(resolve => setTimeout(resolve, 0));
  }

  return { freqFrames, timeFrames, fps };
}

function VersionPageInner() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const songId = params.id as string;
  const versionId = params.versionId as string;

  const waveformRef = useRef<HTMLDivElement>(null);
  const waveformWrapRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const actionsPanelRef = useRef<HTMLDivElement>(null);
  const commentsSurfaceRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyserAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioLoadedRef = useRef(false);
  const nativeAudioRef = useRef<HTMLAudioElement | null>(null);
  const nativeAudioCleanupRef = useRef<(() => void) | null>(null);
  const nativeAudioFallbackRef = useRef(false);
  const precomputedFreqRef = useRef<{ freqFrames: Uint8Array[]; timeFrames: Uint8Array[]; fps: number } | null>(null);
  const waveLoadIdRef = useRef(0);
  const waveRetryTimerRef = useRef<number | null>(null);
  const waveLoadTimeoutRef = useRef<number | null>(null);
  const waveAutoRetryUsedRef = useRef(false);
  const playRequestedRef = useRef(false);
  const gestureAudioRef = useRef<HTMLAudioElement | null>(null);
  const waveSessionKeyRef = useRef<string | null>(null);
  const startWaveformLoadRef = useRef<(() => void) | null>(null);
  const hoverCanvasRef = useRef<HTMLCanvasElement>(null);
  const desktopReactiveCanvasRef = useRef<HTMLCanvasElement>(null);
  const mobileReactiveCanvasRef = useRef<HTMLCanvasElement>(null);
  const mobileReactiveStripRef = useRef<HTMLCanvasElement>(null);
  const hoverXRef = useRef<number>(-1);
  const songTitleRef = useRef<string>('');
  const songImageRef = useRef<string>('');
  const pendingTimestampRef = useRef<number | null>(null);
  const commentDraftDirtyRef = useRef(false);
  const versionFileInputRef = useRef<HTMLInputElement>(null);
  const reactiveAudioContextRef = useRef<AudioContext | null>(null);
  const reactiveAnalyserRef = useRef<AnalyserNode | null>(null);
  const reactiveSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const reactiveSourceElementRef = useRef<HTMLAudioElement | null>(null);
  const reactiveAnimationFrameRef = useRef<number | null>(null);
  const reactiveRefreshTimeoutRef = useRef<number | null>(null);
  const reactivePlayingRef = useRef(false);
  const [visualizerEnabled, setVisualizerEnabled] = useState(true);

  // Normally arrives with the version page payload; this is the fallback.
  const loadVisualizerPreference = useCallback(() => {
    fetch('/api/profile/visualizer', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => setVisualizerEnabled(data?.visualizer_enabled !== false))
      .catch(() => {});
  }, []);
  const startReactiveDrawingRef = useRef<(() => void) | null>(null);

  const [identity, setIdentity] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [workspaceNameForNav, setWorkspaceNameForNav] = useState('');
  // The workspace name is the band name, shown as the artist (hero and lock-screen player).
  const workspaceNameRef = useRef('');
  const artistName = artistNameFromWorkspace(workspaceNameForNav);
  workspaceNameRef.current = artistName;
  const [membershipRoleForNav, setMembershipRoleForNav] = useState<'owner' | 'member' | null>(null);
  const [showMobileWorkspaceSwitcher, setShowMobileWorkspaceSwitcher] = useState(false);
  const mobileWorkspaceButtonRef = useRef<HTMLButtonElement>(null);
  const closeMobileWorkspaceSwitcher = useCallback(() => {
    setShowMobileWorkspaceSwitcher(false);
    mobileWorkspaceButtonRef.current?.focus();
  }, []);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [song, setSong] = useState<Song | null>(null);
  const [version, setVersion] = useState<Version | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const versionsRef = useRef<Version[]>([]);
  const versionIdRef = useRef<string>(versionId);
  const songIdRef = useRef<string>(songId);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>([]);
  const [handoff, setHandoff] = useState<SongHandoffValue | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [initError, setInitError] = useState<{ message: string; status: number | null } | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const loopSongRef = useRef(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [waveErr, setWaveErr] = useState<string | null>(null);
  const [isRetryingWave, setIsRetryingWave] = useState(false);
  const [waveReloadNonce, setWaveReloadNonce] = useState(0);
  const [pendingTimestamp, setPendingTimestamp] = useState<number | null>(null);
  const [nearbyThreadId, setNearbyThreadId] = useState<string | null>(null);
  const [commentsSurfaceOpen, setCommentsSurfaceOpen] = useState(false);
  const [commentsOverlayMode, setCommentsOverlayMode] = useState(false);
  const [editingLabel, setEditingLabel] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [versionEditMode, setVersionEditMode] = useState(false);
  const [confirmDeleteVersionId, setConfirmDeleteVersionId] = useState<string | null>(null);
  const [deletingVersionId, setDeletingVersionId] = useState<string | null>(null);
  const [versionDeleteError, setVersionDeleteError] = useState<string | null>(null);
  const [labelDraft, setLabelDraft] = useState('');
  const [newComment, setNewComment] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [actionModalCommentId, setActionModalCommentId] = useState<string | null>(null);
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [actionText, setActionText] = useState('');
  const [actionStatus, setActionStatus] = useState<ActionStatus>('open');
  const [actionAssignedToUserId, setActionAssignedToUserId] = useState('');
  const [actionsTab, setActionsTab] = useState<ActionsTab>('this_version');
  const [actionFilter, setActionFilter] = useState<'all' | 'open' | 'done' | 'assigned_to_me'>('all');
  // markedCommentIds derived from loaded actions — no separate state needed
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState('');
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);
  const [threadLinkCopied, setThreadLinkCopied] = useState(false);
  const [timestampCopied, setTimestampCopied] = useState(false);
  const [showUploadVersionModal, setShowUploadVersionModal] = useState(false);
  const [showStorageLimit, setShowStorageLimit] = useState(false);
  const [pendingVersionFile, setPendingVersionFile] = useState<File | null>(null);
  const [newVersionLabel, setNewVersionLabel] = useState('');
  const [newVersionNotes, setNewVersionNotes] = useState('');
  const [versionUploadProgress, setVersionUploadProgress] = useState(0);
  const [versionUploadError, setVersionUploadError] = useState('');
  const [uploadingVersion, setUploadingVersion] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [animatedCommentId, setAnimatedCommentId] = useState<string | null>(null);
  const [mobileReactiveStripWidth, setMobileReactiveStripWidth] = useState(700);
  const [showShareModal, setShowShareModal] = useState(false);
  const canManageSharing = membershipRoleForNav === 'owner';
  // B53: deleting versions is owner-only, like deleting songs.
  const canDeleteVersions = membershipRoleForNav === 'owner';
  const [shareToggling, setShareToggling] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState(`/listen/${songId}`);
  const [publicComments, setPublicComments] = useState<Array<{ id: string; author_name: string; body: string; is_hidden: boolean; created_at: string }>>([]);
  const [publicCommentsLoaded, setPublicCommentsLoaded] = useState(false);
  const shareDialogRef = useRef<HTMLDivElement>(null);
  const actionDialogRef = useRef<HTMLDivElement>(null);
  const uploadVersionDialogRef = useRef<HTMLDivElement>(null);
  const versionPickerDialogRef = useRef<HTMLDivElement>(null);
  const mobileBottomNavRef = useRef<HTMLElement>(null);
  const [reactivePalette, setReactivePalette] = useState(() => ({
    primary: DEFAULT_REACTIVE_PRIMARY,
    secondary: DEFAULT_REACTIVE_SECONDARY,
    shadow: darken(DEFAULT_REACTIVE_PRIMARY, 0.42),
  }));
  const [initialLoadNonce, setInitialLoadNonce] = useState(0);
  const statusToastTimerRef = useRef<number | null>(null);
  const commentAnimationTimerRef = useRef<number | null>(null);
  const optimisticCommentCounterRef = useRef(0);
  const dragTaskId = useRef<string | null>(null);

  const closeShareDialog = useCallback(() => setShowShareModal(false), []);
  const closeActionDialog = useCallback(() => {
    setActionModalCommentId(null);
    setEditingActionId(null);
    setActionAssignedToUserId('');
  }, []);
  const closeUploadVersionDialog = useCallback(() => {
    if (!uploadingVersion) setShowUploadVersionModal(false);
  }, [uploadingVersion]);
  const closeVersionPickerDialog = useCallback(() => {
    if (deletingVersionId) return;
    setShowVersionModal(false);
    setVersionEditMode(false);
    setConfirmDeleteVersionId(null);
    setVersionDeleteError(null);
  }, [deletingVersionId]);
  const closeCommentsSurface = useCallback(() => setCommentsSurfaceOpen(false), []);

  useDialogFocus(showShareModal, closeShareDialog, shareDialogRef);
  useDialogFocus(
    Boolean(actionModalCommentId || editingActionId),
    closeActionDialog,
    actionDialogRef
  );
  useDialogFocus(showUploadVersionModal, closeUploadVersionDialog, uploadVersionDialogRef);
  useDialogFocus(showVersionModal, closeVersionPickerDialog, versionPickerDialogRef);
  useDialogFocus(commentsSurfaceOpen && commentsOverlayMode, closeCommentsSurface, commentsSurfaceRef);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1099px)');
    const updateMode = () => setCommentsOverlayMode(media.matches);
    updateMode();
    media.addEventListener('change', updateMode);
    return () => media.removeEventListener('change', updateMode);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const mobileBottomNav = mobileBottomNavRef.current;

    if (!mobileBottomNav) {
      root.style.removeProperty('--tsr-player-safe-area');
      return;
    }

    const updatePlayerSafeArea = () => {
      const height = Math.ceil(mobileBottomNav.getBoundingClientRect().height);
      if (height > 0) {
        root.style.setProperty('--tsr-player-safe-area', `${height}px`);
      } else {
        root.style.removeProperty('--tsr-player-safe-area');
      }
    };

    updatePlayerSafeArea();
    const observer = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(updatePlayerSafeArea);
    observer?.observe(mobileBottomNav);
    window.addEventListener('resize', updatePlayerSafeArea);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updatePlayerSafeArea);
      root.style.removeProperty('--tsr-player-safe-area');
    };
  }, [loading]);

  useEffect(() => {
    commentDraftDirtyRef.current = Boolean(newComment.trim() || replyText.trim());
  }, [newComment, replyText]);

  useEffect(() => {
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (!commentDraftDirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, []);

  useEffect(() => {
    setShareUrl(`${window.location.origin}/listen/${songId}`);
  }, [songId]);

  const clearWaveTimers = useCallback(() => {
    if (waveRetryTimerRef.current) {
      window.clearTimeout(waveRetryTimerRef.current);
      waveRetryTimerRef.current = null;
    }
    if (waveLoadTimeoutRef.current) {
      window.clearTimeout(waveLoadTimeoutRef.current);
      waveLoadTimeoutRef.current = null;
    }
  }, []);

  const stopReactiveDrawing = useCallback(() => {
    if (reactiveAnimationFrameRef.current !== null) {
      cancelAnimationFrame(reactiveAnimationFrameRef.current);
      reactiveAnimationFrameRef.current = null;
    }
  }, []);

  const clearReactiveRefreshTimeout = useCallback(() => {
    if (reactiveRefreshTimeoutRef.current !== null) {
      window.clearTimeout(reactiveRefreshTimeoutRef.current);
      reactiveRefreshTimeoutRef.current = null;
    }
  }, []);

  const getReactiveCanvasEntries = useCallback(() => {
    return [
      {
        canvas: desktopReactiveCanvasRef.current,
        container: heroOverlayRef.current,
      },
      {
        canvas: mobileReactiveCanvasRef.current,
        container: heroRef.current,
      },
      {
        canvas: mobileReactiveStripRef.current,
        container: heroContentRef.current,
      },
    ].filter(
      (entry): entry is { canvas: HTMLCanvasElement; container: HTMLDivElement } =>
        Boolean(entry.canvas && entry.container)
    );
  }, []);

  const drawReactiveIdle = useCallback(() => {
    for (const { canvas } of getReactiveCanvasEntries()) {
      const context = canvas.getContext('2d');
      if (!context) continue;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      context.clearRect(0, 0, width, height);

      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, mixColor(reactivePalette.primary, reactivePalette.secondary, 0.18, 0.16));
      gradient.addColorStop(1, mixColor(reactivePalette.primary, reactivePalette.secondary, 0.82, 0.08));

      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      context.lineWidth = 2;
      context.strokeStyle = 'rgba(255,255,255,0.12)';
      context.beginPath();

      const points = 36;
      for (let i = 0; i < points; i += 1) {
        const x = (width / (points - 1)) * i;
        const y = height * 0.5 + Math.sin(i * 0.55) * 8;

        if (i === 0) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      }

      context.stroke();
    }
  }, [getReactiveCanvasEntries, reactivePalette]);

  const resizeReactiveCanvas = useCallback(() => {
    const ratio = window.devicePixelRatio || 1;
    for (const { canvas, container } of getReactiveCanvasEntries()) {
      const { width, height } = container.getBoundingClientRect();

      canvas.width = Math.max(1, Math.floor(width * ratio));
      canvas.height = Math.max(1, Math.floor(height * ratio));

      const context = canvas.getContext('2d');
      if (context) {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.scale(ratio, ratio);
      }
    }

    if (!reactivePlayingRef.current) {
      drawReactiveIdle();
    }
  }, [drawReactiveIdle, getReactiveCanvasEntries]);

  const queueReactiveCanvasRefresh = useCallback(() => {
    resizeReactiveCanvas();
    requestAnimationFrame(() => {
      resizeReactiveCanvas();
      requestAnimationFrame(() => {
        resizeReactiveCanvas();
      });
    });

    clearReactiveRefreshTimeout();
    reactiveRefreshTimeoutRef.current = window.setTimeout(() => {
      resizeReactiveCanvas();
      reactiveRefreshTimeoutRef.current = null;
    }, 140);
  }, [clearReactiveRefreshTimeout, resizeReactiveCanvas]);

  const startReactiveDrawing = useCallback(() => {
    const analyser = reactiveAnalyserRef.current;
    const precomputed = precomputedFreqRef.current;

    if (!analyser && !precomputed) return;

    const fftSize = analyser ? analyser.fftSize : 2048;
    const freqBins = analyser ? analyser.frequencyBinCount : 1024;
    const timeData = new Uint8Array(fftSize);
    const frequencyData = new Uint8Array(freqBins);

    const render = () => {
      const loop = (Math.sin(performance.now() / 2400) + 1) / 2;
      const accentA = mixColor(reactivePalette.primary, reactivePalette.secondary, loop, 0.24);
      const accentB = mixColor(reactivePalette.primary, reactivePalette.secondary, 1 - loop, 0.18);
      const lineColor = mixColor(reactivePalette.primary, reactivePalette.secondary, loop, 0.46);
      const glowColor = mixColor(reactivePalette.primary, reactivePalette.secondary, 1 - loop, 0.36);

      if (analyser) {
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(frequencyData);
      } else if (precomputed) {
        const ws = wavesurferRef.current;
        const now = ws ? ws.getCurrentTime() : 0;
        const frameIndex = Math.min(
          Math.floor(now * precomputed.fps),
          precomputed.freqFrames.length - 1
        );
        const freqFrame = precomputed.freqFrames[frameIndex];
        const timeFrame = precomputed.timeFrames[frameIndex];
        if (freqFrame) frequencyData.set(freqFrame.slice(0, freqBins));
        if (timeFrame) timeData.set(timeFrame.slice(0, fftSize));
      }
      for (const { canvas } of getReactiveCanvasEntries()) {
        const context = canvas.getContext('2d');
        if (!context) continue;

        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        context.clearRect(0, 0, width, height);

        const wash = context.createLinearGradient(0, 0, width, height);
        wash.addColorStop(0, accentA);
        wash.addColorStop(0.5, mixColor(reactivePalette.primary, reactivePalette.secondary, 0.5, 0.12));
        wash.addColorStop(1, accentB);
        context.fillStyle = wash;
        context.fillRect(0, 0, width, height);

        const bars = 72;
        const barWidth = width / bars;
        for (let i = 0; i < bars; i += 1) {
          const sample = frequencyData[Math.min(frequencyData.length - 1, i * 3)] ?? 0;
          const magnitude = sample / 255;
          const barHeight = 14 + magnitude * height * 0.4;
          const x = i * barWidth;
          const y = height - barHeight;
          const barGradient = context.createLinearGradient(0, y, 0, height);
          barGradient.addColorStop(0, mixColor(reactivePalette.primary, reactivePalette.secondary, loop, 0.34));
          barGradient.addColorStop(1, mixColor(reactivePalette.primary, reactivePalette.secondary, 1 - loop, 0.06));

          context.fillStyle = barGradient;
          context.fillRect(x, y, Math.max(2, barWidth - 4), barHeight);
        }

        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.lineWidth = 3;
        context.strokeStyle = lineColor;
        context.shadowBlur = 34;
        context.shadowColor = glowColor;
        context.beginPath();

        const sliceWidth = width / timeData.length;
        let x = 0;

        for (let i = 0; i < timeData.length; i += 1) {
          const value = timeData[i] / 128;
          const y = (value * height) / 2;

          if (i === 0) {
            context.moveTo(x, y);
          } else {
            context.lineTo(x, y);
          }

          x += sliceWidth;
        }

        context.stroke();
        context.shadowBlur = 0;
      }

      if (reactivePlayingRef.current) {
        reactiveAnimationFrameRef.current = requestAnimationFrame(render);
      } else {
        drawReactiveIdle();
      }
    };

    stopReactiveDrawing();
    reactiveAnimationFrameRef.current = requestAnimationFrame(render);
  }, [drawReactiveIdle, getReactiveCanvasEntries, reactivePalette, stopReactiveDrawing]);

  startReactiveDrawingRef.current = startReactiveDrawing;

  const ensureReactiveAudioGraph = useCallback(async (audio: HTMLAudioElement | null) => {
    if (!audio) return false;

    if (reactiveSourceElementRef.current && reactiveSourceElementRef.current !== audio) {
      if (reactiveAudioContextRef.current) {
        await reactiveAudioContextRef.current.close();
      }
      reactiveAudioContextRef.current = null;
      reactiveSourceRef.current = null;
      reactiveAnalyserRef.current = null;
      reactiveSourceElementRef.current = null;
    }

    if (!reactiveAudioContextRef.current) {
      const AudioContextCtor = window.AudioContext || (window as typeof window & {
        webkitAudioContext?: typeof AudioContext;
      }).webkitAudioContext;

      if (!AudioContextCtor) return false;

      reactiveAudioContextRef.current = new AudioContextCtor();
    }

    if (!reactiveSourceRef.current) {
      reactiveSourceRef.current = reactiveAudioContextRef.current.createMediaElementSource(audio);
      reactiveSourceElementRef.current = audio;
      reactiveAnalyserRef.current = reactiveAudioContextRef.current.createAnalyser();
      reactiveAnalyserRef.current.fftSize = 2048;
      reactiveAnalyserRef.current.smoothingTimeConstant = 0.82;

      reactiveSourceRef.current.connect(reactiveAnalyserRef.current);
      reactiveAnalyserRef.current.connect(reactiveAudioContextRef.current.destination);
    }

    if (reactiveAudioContextRef.current.state === 'suspended') {
      await reactiveAudioContextRef.current.resume();
    }

    return true;
  }, []);

  const retryWaveform = useCallback((mode: 'auto' | 'manual' = 'manual') => {
    clearWaveTimers();
    waveLoadIdRef.current += 1;
    startWaveformLoadRef.current = null;
    if (mode === 'manual') {
      waveAutoRetryUsedRef.current = false;
      nativeAudioFallbackRef.current = false;
      playRequestedRef.current = true;
    }
    audioLoadedRef.current = false;
    setWaveErr(null);
    setIsReady(false);
    setIsPlaying(playRequestedRef.current);
    setIsRetryingWave(mode === 'auto');
    setCurrentTime(0);
    setDuration(0);
    setWaveReloadNonce(count => count + 1);
  }, [clearWaveTimers]);

  const showStatusToast = useCallback((message: string) => {
    if (statusToastTimerRef.current) {
      window.clearTimeout(statusToastTimerRef.current);
    }
    setStatusToast(message);
    statusToastTimerRef.current = window.setTimeout(() => {
      setStatusToast(null);
      statusToastTimerRef.current = null;
    }, 2200);
  }, []);

  const attachNativeAudioEvents = useCallback((audio: HTMLAudioElement, loadId: number) => {
    audio.loop = loopSongRef.current;
    nativeAudioCleanupRef.current?.();

    const updateDuration = () => {
      if (loadId !== waveLoadIdRef.current) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const updateTime = () => {
      if (loadId === waveLoadIdRef.current) setCurrentTime(audio.currentTime || 0);
    };
    const handlePlay = () => {
      if (loadId !== waveLoadIdRef.current) return;
      playRequestedRef.current = true;
      if (nativeAudioFallbackRef.current) {
        setIsReady(true);
        setWaveErr(null);
      }
      setIsPlaying(true);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'playing';
      }
    };
    const handlePause = () => {
      if (loadId !== waveLoadIdRef.current) return;
      playRequestedRef.current = false;
      setIsPlaying(false);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'paused';
      }
    };
    const handleEnded = () => {
      if (loadId !== waveLoadIdRef.current) return;
      playRequestedRef.current = false;
      setIsPlaying(false);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'none';
      }
    };

    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    nativeAudioCleanupRef.current = () => {
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('durationchange', updateDuration);
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const playNativeAudioFallback = useCallback(async (url: string, reason: string, loadId = waveLoadIdRef.current) => {
    if (loadId !== waveLoadIdRef.current || !playRequestedRef.current) return;
    const waveAudio = audioRef.current;
    let audio = nativeAudioRef.current;

    if (!audio) {
      audio = new Audio();
      audio.preload = 'metadata';
      audio.crossOrigin = 'anonymous';
      nativeAudioRef.current = audio;
    }

    clearWaveTimers();
    nativeAudioCleanupRef.current?.();
    nativeAudioCleanupRef.current = null;
    nativeAudioFallbackRef.current = true;
    if (wavesurferRef.current) {
      try { wavesurferRef.current.pause(); } catch {}
    }
    if (waveAudio && waveAudio !== audio) {
      try {
        waveAudio.pause();
        waveAudio.removeAttribute('src');
        waveAudio.load();
      } catch {}
    }

    audioRef.current = audio;
    analyserAudioRef.current = null;
    if (reactiveAudioContextRef.current) {
      await reactiveAudioContextRef.current.close();
    }
    if (loadId !== waveLoadIdRef.current || !playRequestedRef.current) return;
    reactiveAudioContextRef.current = null;
    reactiveSourceRef.current = null;
    reactiveSourceElementRef.current = null;
    reactiveAnalyserRef.current = null;
    attachNativeAudioEvents(audio, loadId);
    setIsRetryingWave(false);
    setWaveErr(null);
    setIsReady(true);
    logVersionInit('native-audio:fallback', { reason });

    if (audio.src !== url) {
      audio.src = url;
      audio.load();
    }

    await resumeNativeAudio(audio, { isCurrent: () => loadId === waveLoadIdRef.current });
  }, [attachNativeAudioEvents, clearWaveTimers]);

  const reportPlaybackFailure = useCallback((error: unknown, loadId: number) => {
    if (loadId !== waveLoadIdRef.current || (error instanceof Error && error.name === 'AbortError')) return;
    playRequestedRef.current = false;
    setIsPlaying(false);
    setWaveErr(error instanceof Error && error.name === 'NotAllowedError'
      ? 'Playback was blocked by the browser. Tap Play to try again.'
      : 'Playback could not start. Tap Play to try again.');
  }, []);

  const handlePlaybackToggle = useCallback(() => {
    if (!audioUrl || loading) return;
    const loadId = waveLoadIdRef.current;
    const audio = audioRef.current;
    if (nativeAudioFallbackRef.current && audio) {
      playRequestedRef.current = audio.paused;
      setIsPlaying(audio.paused);
      if (audio.paused) {
        setWaveErr(null);
        void resumeNativeAudio(audio, { isCurrent: () => loadId === waveLoadIdRef.current })
          .catch(error => reportPlaybackFailure(error, loadId));
      } else {
        audio.pause();
      }
      return;
    }

    if (!isReady) {
      if (playRequestedRef.current) return;
      playRequestedRef.current = true;
      setIsPlaying(true);
      // Start the actual media inside the tap, before waveform fetch/decode or module import.
      // Keep this element when WaveSurfer attaches so Safari retains its user activation.
      const audio = wavesurferRef.current?.getMediaElement() as HTMLAudioElement | undefined
        ?? gestureAudioRef.current ?? new Audio();
      gestureAudioRef.current = audio;
      audio.crossOrigin = 'anonymous';
      audio.loop = loopSongRef.current;
      if (!audio.getAttribute('src')) audio.src = audioUrl;
      const play = wavesurferRef.current ? wavesurferRef.current.play() : audio.play();
      void play.catch(error => reportPlaybackFailure(error, loadId));
      if (waveErr && !waveErr.startsWith('Playback ')) {
        retryWaveform('manual');
      } else {
        setWaveErr(null);
        startWaveformLoadRef.current?.();
      }
      return;
    }

    const ws = wavesurferRef.current;
    if (!ws) return;
    playRequestedRef.current = !ws.isPlaying();
    setIsPlaying(playRequestedRef.current);
    setWaveErr(null);
    void ws.playPause().catch(error => reportPlaybackFailure(error, loadId));
  }, [audioUrl, isReady, loading, reportPlaybackFailure, retryWaveform, waveErr]);

  const handlePlayFromStart = useCallback(() => {
    if (!audioUrl || loading) return;
    if (!isReady) {
      handlePlaybackToggle();
      return;
    }

    const loadId = waveLoadIdRef.current;
    const audio = audioRef.current;
    const ws = wavesurferRef.current;
    setWaveErr(null);
    if (nativeAudioFallbackRef.current && audio) {
      audio.currentTime = 0;
      setCurrentTime(0);
      void resumeNativeAudio(audio, { isCurrent: () => loadId === waveLoadIdRef.current })
          .catch(error => reportPlaybackFailure(error, loadId));
    } else if (ws) {
      ws.setTime(0);
      setCurrentTime(0);
      void ws.play().catch(error => reportPlaybackFailure(error, loadId));
    }
  }, [audioUrl, handlePlaybackToggle, isReady, loading, reportPlaybackFailure]);

  const handleLoopSong = useCallback(() => {
    loopSongRef.current = !loopSongRef.current;
    setIsLooping(loopSongRef.current);
    if (audioRef.current) audioRef.current.loop = loopSongRef.current;
  }, []);

  useEffect(() => {
    let mounted = true;

    // In development, React Strict Mode intentionally mounts, cleans up,
    // and remounts effects once to flush side-effect bugs. That causes this
    // init sequence to log twice locally, while production runs it once per
    // actual page load/version change.
    async function resolveIdentity() {
      setBootstrapError(null);
      try {
        logVersionInit('bootstrap:start', { songId, versionId });
        const payload = await fetchJsonWithTimeout<BootstrapPayload>(
          '/api/auth/bootstrap',
          { cache: 'no-store' },
          'bootstrap',
          BOOTSTRAP_TIMEOUT_MS
        );

        if (!mounted) return;

        if (payload?.identity?.authorName) {
          applyIdentity(payload.identity);
          logVersionInit('bootstrap:resolved', {
            authorName: payload.identity.authorName,
            userId: payload.identity.userId,
          });
          void loadWorkspaceMembers().catch(error => {
            console.error('Workspace members load error:', error);
            logVersionInit('workspace-members:failed', {
              message: error instanceof Error ? error.message : String(error),
            });
          });
          return;
        }

        const legacyIdentity = getIdentity();
        if (legacyIdentity) {
          setIdentity(legacyIdentity);
          setAvatarUrl(null);
          setCurrentUserId(null);
          logVersionInit('bootstrap:fallback-legacy-identity', { legacyIdentity });
          return;
        }

        logVersionInit('bootstrap:missing-identity');
        setBootstrapError('Could not check your session. Please try again.');
      } catch (error) {
        console.error('Version page bootstrap error:', error);
        if (!mounted) return;

        const legacyIdentity = getIdentity();
        if (legacyIdentity) {
          setIdentity(legacyIdentity);
          setAvatarUrl(null);
          setCurrentUserId(null);
          logVersionInit('bootstrap:error-fallback-legacy-identity', { legacyIdentity });
          return;
        }

        logVersionInit('bootstrap:failed-without-identity', {
          message: error instanceof Error ? error.message : String(error),
        });
        if (error instanceof VersionPageRequestError && error.status === 401) {
          router.push(`/login?redirectTo=${encodeURIComponent(`/songs/${songId}/versions/${versionId}`)}`);
          return;
        }
        setBootstrapError('Could not check your session. Please try again.');
      }
    }

    logVersionInit('page:init-start', { songId, versionId, initialLoadNonce });
    // The version page payload carries the identity, so the separate session
    // check only runs when it did not (an error, or an older response).
    void load().then(identityApplied => {
      if (mounted && !identityApplied) void resolveIdentity();
    });

    return () => {
      mounted = false;
    };
  }, [initialLoadNonce, router, songId, versionId]);

  useEffect(() => {
    resizeReactiveCanvas();

    const handleResize = () => resizeReactiveCanvas();
    window.addEventListener('resize', handleResize);
    const observer = typeof ResizeObserver !== 'undefined' && heroOverlayRef.current
      ? new ResizeObserver(() => resizeReactiveCanvas())
      : null;

    if (observer && heroOverlayRef.current) {
      observer.observe(heroOverlayRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
      stopReactiveDrawing();
      clearReactiveRefreshTimeout();
    };
  }, [clearReactiveRefreshTimeout, resizeReactiveCanvas, stopReactiveDrawing]);

  useEffect(() => {
    const heroContent = heroContentRef.current;

    if (!heroContent) return;

    const updateWidth = () => {
      const { width } = heroContent.getBoundingClientRect();
      setMobileReactiveStripWidth(Math.max(320, Math.round(width)));
    };

    updateWidth();

    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => updateWidth())
      : null;

    observer?.observe(heroContent);
    window.addEventListener('resize', updateWidth);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      queueReactiveCanvasRefresh();
    }
  }, [loading, queueReactiveCanvasRefresh, song?.image_url, versionId]);

  // Load public comments for moderation when share modal opens
  useEffect(() => {
    if (showShareModal && song?.public_comments_enabled && !publicCommentsLoaded) {
      fetch(`/api/songs/${songId}/public-comments`)
        .then(r => r.ok ? r.json() : { comments: [] })
        .then(d => { setPublicComments(d.comments ?? []); setPublicCommentsLoaded(true); })
        .catch(() => {});
    }
  }, [showShareModal, song?.public_comments_enabled, publicCommentsLoaded, songId]);

  useEffect(() => {
    if (!song?.image_url) {
      setReactivePalette({
        primary: DEFAULT_REACTIVE_PRIMARY,
        secondary: DEFAULT_REACTIVE_SECONDARY,
        shadow: darken(DEFAULT_REACTIVE_PRIMARY, 0.42),
      });
      return;
    }

    let cancelled = false;

    void extractPaletteFromImageUrl(song.image_url)
      .then(nextPalette => {
        if (!cancelled) {
          setReactivePalette(nextPalette);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReactivePalette({
            primary: DEFAULT_REACTIVE_PRIMARY,
            secondary: DEFAULT_REACTIVE_SECONDARY,
            shadow: darken(DEFAULT_REACTIVE_PRIMARY, 0.42),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [song?.image_url]);

  useEffect(() => {
    if (isPlaying) {
      if (nativeAudioFallbackRef.current) {
        reactivePlayingRef.current = false;
        stopReactiveDrawing();
        return;
      }

      const isMobile = typeof navigator !== 'undefined' &&
        /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        reactivePlayingRef.current = true;
        startReactiveDrawing();
      } else {
        void ensureReactiveAudioGraph(analyserAudioRef.current).then(ready => {
          if (ready) {
            reactivePlayingRef.current = true;
            startReactiveDrawing();
          }
        });
      }
    } else {
      reactivePlayingRef.current = false;
      stopReactiveDrawing();
      drawReactiveIdle();
    }
  }, [drawReactiveIdle, ensureReactiveAudioGraph, isPlaying, isReady, startReactiveDrawing, stopReactiveDrawing]);

  useEffect(() => {
    return () => {
      if (statusToastTimerRef.current) {
        window.clearTimeout(statusToastTimerRef.current);
      }
      if (commentAnimationTimerRef.current) {
        window.clearTimeout(commentAnimationTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      if (window.innerWidth <= 768) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable
        )
      ) {
        return;
      }

      event.preventDefault();

      handlePlaybackToggle();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePlaybackToggle]);

  const triggerCommentAnimation = useCallback((commentId: string | null) => {
    if (!commentId) return;
    if (commentAnimationTimerRef.current) {
      window.clearTimeout(commentAnimationTimerRef.current);
    }
    setAnimatedCommentId(commentId);
    commentAnimationTimerRef.current = window.setTimeout(() => {
      setAnimatedCommentId(current => (current === commentId ? null : current));
      commentAnimationTimerRef.current = null;
    }, 700);
  }, []);

  async function load(): Promise<boolean> {
    setLoading(true);
    setInitError(null);
    let loadErrorMessage: string | null = null;
    try {
      logVersionInit('load:start', { songId, versionId });

      // One request for the song, version, version list, identity, comments,
      // actions, tasks, members and visualizer preference, so the server
      // checks the session once instead of about seven times.
      const corePayload = await fetchJsonWithTimeout<VersionPagePayload>(
        `/api/songs/${songId}/versions/${versionId}`,
        { cache: 'no-store' },
        'core'
      );
      const songPayload = { song: corePayload?.song };
      const versionPayload = { version: corePayload?.version };
      const versionsPayload = { versions: corePayload?.versions };

      if (!songPayload?.song) {
        throw new Error('Could not load this song.');
      }

      if (!versionPayload?.version) {
        throw new Error('Could not load this version.');
      }

      if (!Array.isArray(versionsPayload?.versions)) {
        throw new Error('Could not load the version list.');
      }

      setSong({
        ...songPayload.song,
        is_public: songPayload.song.is_public ?? false,
        public_comments_enabled: songPayload.song.public_comments_enabled ?? false,
      });
      songTitleRef.current = songPayload.song.title ?? '';
      songImageRef.current = songPayload.song.image_url ?? '';
      setVersion(versionPayload.version);
      setVersions(versionsPayload.versions);
      versionsRef.current = versionsPayload.versions;

      if (versionPayload.version?.audioUrl) {
        setAudioUrl(versionPayload.version.audioUrl);
        logVersionInit('audio-url:resolved', {
          source: 'signed-version-url',
          hasUrl: true,
        });
      } else if (versionPayload.version?.audioMissing) {
        const message = getMissingAudioMessage();
        setAudioUrl(null);
        setWaveErr(message);
        showStatusToast(message);
        logVersionInit('audio-url:missing-object', {
          filePath: versionPayload.version.file_path,
        });
      } else if (versionPayload.version?.file_path) {
        const message = 'This version could not prepare a signed audio URL. Please refresh and try again.';
        setAudioUrl(null);
        setWaveErr(message);
        showStatusToast(message);
        logVersionInit('audio-url:missing-signed-url', {
          filePath: versionPayload.version.file_path,
        });
      } else {
        setAudioUrl(null);
        showStatusToast('This version is missing an audio file path.');
      }

      const extras = corePayload?.extras ?? {};
      const identityApplied = Boolean(corePayload?.identity?.authorName);
      if (corePayload?.identity?.authorName) {
        applyIdentity(corePayload.identity);
        // A retry can succeed after an earlier session check failed.
        setBootstrapError(null);
      }
      if (Array.isArray(extras.threads)) setThreads(extras.threads);
      if (Array.isArray(extras.actions)) setActions(extras.actions);
      if (Array.isArray(extras.tasks)) setTasks(extras.tasks);
      if (Array.isArray(extras.members)) setWorkspaceMembers(extras.members);
      setHandoff(extras.handoff && typeof extras.handoff === 'object' ? extras.handoff : null);
      if (typeof extras.visualizerEnabled === 'boolean') {
        setVisualizerEnabled(extras.visualizerEnabled);
      } else {
        loadVisualizerPreference();
      }

      // Anything the payload could not include is fetched from its own route.
      const secondaryLoads = Promise.allSettled([
        Array.isArray(extras.threads) ? Promise.resolve() : loadThreads(),
        Array.isArray(extras.actions) ? Promise.resolve() : loadActions(),
        Array.isArray(extras.tasks) ? Promise.resolve() : loadTasks(),
        Array.isArray(extras.members) || !identityApplied ? Promise.resolve() : loadWorkspaceMembers(),
        extras.handoff ? Promise.resolve() : loadHandoff(),
      ]);

      // Clear loading as soon as core data is ready — page is now visible
      setLoading(false);
      logVersionInit('load:success', {
        songId,
        versionId,
        hasAudioUrl: Boolean(versionPayload.version?.file_path),
      });

      // Threads/actions/tasks were started with the core request above.
      void secondaryLoads.then(results => {
        const failed = results.find(result => result.status === 'rejected');
        if (failed) {
          console.error('Version page secondary load error:', failed.reason);
          return;
        }
        setStatusToast(null);
      });
      return identityApplied;
    } catch (error) {
      console.error('Version page load error:', error);
      const message = error instanceof Error ? error.message : 'Could not load this version.';
      const status = error instanceof VersionPageRequestError ? error.status : null;
      // A link to a deleted version opens the song's newest version instead.
      if (status === 404 && message === 'Version not found' && await openNewestVersionAfterMissing()) {
        return false;
      }
      loadErrorMessage = message;
      setInitError({ message, status });
      showStatusToast(message);
      logVersionInit('load:failed', { message, status });
      setLoading(false);
      logVersionInit('load:complete', {
        loadingCleared: true,
        hasInitError: Boolean(loadErrorMessage),
      });
      return false;
    }
  }

  async function openNewestVersionAfterMissing() {
    try {
      const response = await fetch(`/api/songs/${songId}/versions`, { cache: 'no-store' });
      if (!response.ok) return false;
      const payload = await response.json().catch(() => null) as { versions?: Array<{ id?: string }> } | null;
      const newestId = payload?.versions?.[0]?.id;
      if (!newestId || newestId === versionId) return false;
      router.replace(`/songs/${songId}/versions/${newestId}?deleted=1`);
      return true;
    } catch {
      return false;
    }
  }

  function applyIdentity(nextIdentity: BootstrapPayload['identity']) {
    setIdentity(nextIdentity.authorName);
    setAvatarUrl(nextIdentity.avatarUrl ?? null);
    setCurrentUserId(nextIdentity.userId);
    setWorkspaceNameForNav(nextIdentity.workspaceName ?? '');
    setMembershipRoleForNav(nextIdentity.membershipRole ?? null);
  }

  async function loadThreads() {
    const payload = await fetchJsonWithTimeout<{ threads: Thread[] }>(
      `/api/versions/${versionId}/threads`,
      { cache: 'no-store' },
      'threads'
    );

    if (!Array.isArray(payload?.threads)) {
      throw new Error('Could not load comments.');
    }

    setThreads(payload.threads);
  }

  async function loadActions() {
    // Fetch via the canonical server route so the UI never depends on anon
    // client joins for comment-linked action state.
    const payload = await fetchJsonWithTimeout<{ actions: Action[] }>(
      `/api/actions/by-song/${songId}`,
      { cache: 'no-store' },
      'actions'
    );
    if (!Array.isArray(payload?.actions)) {
      throw new Error('Could not load actions.');
    }
    setActions(payload.actions);
  }

  async function loadHandoff() {
    // Leave the box hidden if the handoff cannot be read (for example before
    // the database migration has run), rather than showing an error.
    try {
      const payload = await fetchJsonWithTimeout<{ handoff?: SongHandoffValue }>(
        `/api/songs/${songId}/handoff`,
        { cache: 'no-store' },
        'song-handoff'
      );
      if (payload?.handoff) setHandoff(payload.handoff);
    } catch (error) {
      console.warn('Song handoff unavailable:', error);
    }
  }

  async function loadWorkspaceMembers() {
    const payload = await fetchJsonWithTimeout<{ members: WorkspaceMember[] }>(
      '/api/workspace/members',
      { cache: 'no-store' },
      'workspace-members'
    );

    if (!Array.isArray(payload?.members)) {
      throw new Error('Could not load workspace members.');
    }

    setWorkspaceMembers(payload.members);
  }

  // Deep link: open thread from email. Re-runs when isReady/duration change
  // so the seek fires even if waveform loads after threads.
  useEffect(() => {
    const threadId = searchParams.get('thread') || searchParams.get('threadId');
    if (!threadId || threads.length === 0) return;
    setSelectedThreadId(threadId);
    setCommentsSurfaceOpen(true);
    const t = threads.find(x => x.id === threadId);
    if (!t) return;
    if (wavesurferRef.current && isReady && duration > 0) {
      wavesurferRef.current.seekTo(t.timestamp_seconds / duration);
    }
  }, [searchParams, threads, isReady, duration]);

  useEffect(() => {
    const requestedActionsTab = searchParams.get('actionsTab');
    if (requestedActionsTab === 'all_versions' || requestedActionsTab === 'this_version') {
      setActionsTab(requestedActionsTab);
      return;
    }

    setActionsTab('this_version');
  }, [searchParams, versionId]);

  useEffect(() => {
    const requestedActionFilter = searchParams.get('actionFilter');
    if (
      requestedActionFilter === 'all' ||
      requestedActionFilter === 'open' ||
      requestedActionFilter === 'done' ||
      requestedActionFilter === 'assigned_to_me'
    ) {
      setActionFilter(requestedActionFilter);
    }
  }, [searchParams, versionId]);

  useEffect(() => {
    const focus = searchParams.get('focus');
    if (!focus || loading) return;

    if (focus === 'threads') {
      setCommentsSurfaceOpen(true);
    }

    const target = focus === 'actions'
      ? actionsPanelRef.current
      : focus === 'threads'
        ? commentsSurfaceRef.current
        : null;

    if (!target) return;

    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [searchParams, loading, versionId, actions.length, threads.length]);

  const deletedNoticeShownRef = useRef<string | null>(null);
  useEffect(() => {
    if (loading || searchParams.get('deleted') !== '1') return;
    if (deletedNoticeShownRef.current === versionId) return;
    deletedNoticeShownRef.current = versionId;
    showStatusToast('Version deleted. Showing the latest version.');
  }, [searchParams, loading, versionId, showStatusToast]);

  const initWaveSurfer = useCallback(async (container: HTMLDivElement, url: string) => {
    const loadId = ++waveLoadIdRef.current;
    clearWaveTimers();
    startWaveformLoadRef.current = null;
    logVersionInit('wave:init-start', { loadId, hasContainer: container.isConnected, url });

    if (wavesurferRef.current) {
      if (gestureAudioRef.current === wavesurferRef.current.getMediaElement()) gestureAudioRef.current = null;
      try { wavesurferRef.current.destroy(); } catch {}
      wavesurferRef.current = null;
    }
    nativeAudioCleanupRef.current?.();
    nativeAudioCleanupRef.current = null;
    nativeAudioFallbackRef.current = false;
    if (nativeAudioRef.current) {
      try {
        nativeAudioRef.current.pause();
        nativeAudioRef.current.removeAttribute('src');
        nativeAudioRef.current.load();
      } catch {}
      nativeAudioRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      } catch {}
      audioRef.current = null;
    }
    if (analyserAudioRef.current) {
      try {
        analyserAudioRef.current.pause();
        analyserAudioRef.current.src = '';
      } catch {}
      analyserAudioRef.current = null;
    }

    const WaveSurfer = (await import('wavesurfer.js')).default;
    if (!container.isConnected || loadId !== waveLoadIdRef.current) {
      logVersionInit('wave:init-cancelled', { loadId, containerConnected: container.isConnected });
      return;
    }

    precomputedFreqRef.current = null;
    reactiveSourceRef.current = null;
    reactiveSourceElementRef.current = null;
    reactiveAnalyserRef.current = null;
    if (reactiveAudioContextRef.current) {
      void reactiveAudioContextRef.current.close();
      reactiveAudioContextRef.current = null;
    }

    let failureHandled = false;
    const handleWaveFailure = (message: string) => {
      if (loadId !== waveLoadIdRef.current || failureHandled) return;
      failureHandled = true;
      clearWaveTimers();
      startWaveformLoadRef.current = null;
      logVersionInit('wave:init-failed', { loadId, message });

      // WaveSurfer decodes separately from the media element. Keep a playable
      // stream attached if that separate request or decode fails.
      if (!audio.error && audio.readyState >= audio.HAVE_CURRENT_DATA) {
        setIsRetryingWave(false);
        setIsReady(true);
        return;
      }

      if (playRequestedRef.current && !waveAutoRetryUsedRef.current) {
        waveAutoRetryUsedRef.current = true;
        setWaveErr('Waveform load interrupted. Retrying…');
        setIsRetryingWave(true);
        waveRetryTimerRef.current = window.setTimeout(() => {
          if (loadId !== waveLoadIdRef.current) return;
          retryWaveform('auto');
        }, 350);
        return;
      }

      setIsRetryingWave(false);
      playRequestedRef.current = false;
      setIsPlaying(false);
      setIsReady(false);
      setWaveErr(message);
    };

    let fallbackStarted = false;
    const handleWaveError = (error: Error) => {
      const message = error?.message || String(error);
      if (loadId !== waveLoadIdRef.current || failureHandled || fallbackStarted || message.toLowerCase().includes('aborted')) return;
      if (!playRequestedRef.current || (!audio.error && audio.readyState >= audio.HAVE_CURRENT_DATA)) {
        handleWaveFailure(message);
        return;
      }
      fallbackStarted = true;
      clearWaveTimers();
      void playNativeAudioFallback(url, message, loadId).catch(fallbackError => {
        if (fallbackError instanceof Error && fallbackError.name === 'NotAllowedError') {
          reportPlaybackFailure(fallbackError, loadId);
          return;
        }
        handleWaveFailure(fallbackError instanceof Error ? fallbackError.message : 'Failed to load audio. Please try again.');
      });
    };

    const media = gestureAudioRef.current ?? new Audio();
    gestureAudioRef.current = media;
    if (!playRequestedRef.current && media.paused) media.removeAttribute('src');
    const initialMediaSrc = media.src;
    const ws = WaveSurfer.create({
      media,
      container,
      waveColor: 'rgba(244,237,228,0.18)',
      progressColor: '#C0392B',
      cursorColor: 'rgba(244,237,228,0.6)',
      cursorWidth: 1,
      height: 96,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      interact: true,
      normalize: true,
    });

    const audio = ws.getMediaElement() as HTMLAudioElement;
    audioRef.current = audio;
    analyserAudioRef.current = audio;
    attachNativeAudioEvents(audio, loadId);

    ws.on('ready', (dur: number) => {
      if (loadId !== waveLoadIdRef.current || failureHandled || nativeAudioFallbackRef.current) return;
      clearWaveTimers();
      setWaveErr(null);
      setDuration(dur);
      setIsReady(true);
      setIsRetryingWave(false);
      logVersionInit('wave:ready', { loadId, duration: dur });
      if (playRequestedRef.current && !nativeAudioFallbackRef.current && audio.paused) {
        void ws.play().catch(error => reportPlaybackFailure(error, loadId));
      }

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        const audioBuffer = ws.getDecodedData();
        if (audioBuffer) {
          void precomputeFrequencyFrames(audioBuffer).then(frames => {
            if (loadId === waveLoadIdRef.current) {
              precomputedFreqRef.current = frames;
              if (reactivePlayingRef.current) {
                startReactiveDrawingRef.current?.();
              }
            }
          });
        }
      }
    });
    ws.on('timeupdate', (t: number) => {
      if (loadId === waveLoadIdRef.current) setCurrentTime(t);
    });
    ws.on('seeking', (t: number) => {
      if (loadId === waveLoadIdRef.current) setCurrentTime(t);
    });
    ws.on('play', () => {
      if (loadId !== waveLoadIdRef.current) return;
      playRequestedRef.current = true;
      setIsPlaying(true);
      if ('mediaSession' in navigator) {
        const artwork: MediaImage[] = songImageRef.current
          ? [{ src: songImageRef.current, sizes: '512x512', type: 'image/jpeg' }]
          : [];
        navigator.mediaSession.metadata = new MediaMetadata({
          title: songTitleRef.current || 'Song Room',
          artist: workspaceNameRef.current,
          album: 'Song Room',
          artwork,
        });
        navigator.mediaSession.setActionHandler('play', () => ws.play());
        navigator.mediaSession.setActionHandler('pause', () => ws.pause());

        // Wire next/previous to navigate to adjacent versions
        const allVersions = versionsRef.current ?? [];
        const currentIdx = allVersions.findIndex(v => v.id === versionIdRef.current);

        navigator.mediaSession.setActionHandler('previoustrack',
          currentIdx > 0
            ? () => {
                const prev = allVersions[currentIdx - 1];
                if (!prev) return;
                if (commentDraftDirtyRef.current && !window.confirm('Discard your unfinished comment?')) return;
                router.push(`/songs/${songIdRef.current}/versions/${prev.id}`);
              }
            : null
        );
        navigator.mediaSession.setActionHandler('nexttrack',
          currentIdx < allVersions.length - 1
            ? () => {
                const next = allVersions[currentIdx + 1];
                if (!next) return;
                if (commentDraftDirtyRef.current && !window.confirm('Discard your unfinished comment?')) return;
                router.push(`/songs/${songIdRef.current}/versions/${next.id}`);
              }
            : null
        );

        navigator.mediaSession.playbackState = 'playing';
      }
    });
    ws.on('pause', () => {
      if (loadId !== waveLoadIdRef.current || nativeAudioFallbackRef.current) return;
      playRequestedRef.current = false;
      setIsPlaying(false);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'paused';
      }
    });
    ws.on('finish', () => {
      if (loadId !== waveLoadIdRef.current) return;
      playRequestedRef.current = false;
      setIsPlaying(false);
    });
    ws.on('error', handleWaveError);

    wavesurferRef.current = ws;
    startWaveformLoadRef.current = () => {
      if (loadId !== waveLoadIdRef.current || failureHandled || audioLoadedRef.current || !playRequestedRef.current) return;
      audioLoadedRef.current = true;
      waveLoadTimeoutRef.current = window.setTimeout(() => {
        handleWaveFailure('Waveform took too long to load. Try again.');
      }, 12000);
      void ws.load(audio.src || url).catch(handleWaveError);
    };
    // WaveSurfer automatically loads an external element that already has a source.
    // Don't duplicate that fetch when the tap arrived during module initialization.
    if (initialMediaSrc) {
      audioLoadedRef.current = true;
      waveLoadTimeoutRef.current = window.setTimeout(() => {
        handleWaveFailure('Waveform took too long to load. Try again.');
      }, 12000);
    } else if (playRequestedRef.current) {
      startWaveformLoadRef.current();
    }
  }, [attachNativeAudioEvents, clearWaveTimers, playNativeAudioFallback, reportPlaybackFailure, retryWaveform, router]);

  const stopPlayback = useCallback((preservePlayRequest = false) => {
    if (!preservePlayRequest) playRequestedRef.current = false;
    gestureAudioRef.current?.pause();
    if (wavesurferRef.current) {
      try { wavesurferRef.current.pause(); } catch {}
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {}
    }
    if (nativeAudioRef.current && nativeAudioRef.current !== audioRef.current) {
      try {
        nativeAudioRef.current.pause();
        nativeAudioRef.current.currentTime = 0;
      } catch {}
    }
    reactivePlayingRef.current = false;
    stopReactiveDrawing();
    drawReactiveIdle();
    setIsPlaying(false);
  }, [drawReactiveIdle, stopReactiveDrawing]);

  const confirmDiscardCommentDraft = useCallback(() => {
    if (!commentDraftDirtyRef.current) return true;
    return window.confirm('Discard your unfinished comment?');
  }, []);

  const navigateFromReview = useCallback((path: string) => {
    if (!confirmDiscardCommentDraft()) return false;
    stopPlayback();
    router.push(path);
    return true;
  }, [confirmDiscardCommentDraft, router, stopPlayback]);

  // B53: owner-only delete from the Choose version dialog. The server refuses
  // the last version; deleting the open version moves to the newest remaining.
  const deleteVersion = useCallback(async (target: Version) => {
    setDeletingVersionId(target.id);
    setVersionDeleteError(null);
    try {
      const response = await fetch(`/api/versions/${target.id}`, { method: 'DELETE' });
      const payload = await response.json().catch(() => null) as { error?: string; nextVersionId?: string | null } | null;
      if (!response.ok) {
        throw new Error(payload?.error || 'Could not delete this version. Please try again.');
      }

      const remaining = versionsRef.current.filter(v => v.id !== target.id);
      versionsRef.current = remaining;
      setVersions(remaining);
      setConfirmDeleteVersionId(null);

      if (target.id === versionId) {
        const nextId = payload?.nextVersionId || remaining[0]?.id;
        setShowVersionModal(false);
        setVersionEditMode(false);
        stopPlayback();
        router.replace(nextId ? `/songs/${songId}/versions/${nextId}?deleted=1` : '/dashboard');
        return;
      }

      if (remaining.length <= 1) setVersionEditMode(false);
      showStatusToast(`Deleted ${target.display_name || getVersionDisplayLabel(target)}`);
    } catch (error) {
      setVersionDeleteError(error instanceof Error ? error.message : 'Could not delete this version. Please try again.');
    } finally {
      setDeletingVersionId(null);
    }
  }, [router, showStatusToast, songId, stopPlayback, versionId]);

  const pauseForComment = useCallback(() => {
    playRequestedRef.current = false;
    gestureAudioRef.current?.pause();
    if (wavesurferRef.current) {
      try { wavesurferRef.current.pause(); } catch {}
    }
    if (audioRef.current) {
      try { audioRef.current.pause(); } catch {}
    }
    if (nativeAudioRef.current && nativeAudioRef.current !== audioRef.current) {
      try { nativeAudioRef.current.pause(); } catch {}
    }
    setIsPlaying(false);
  }, []);

  const seekToTime = (seconds: number) => {
    if (duration <= 0) return;
    const nextTime = clamp(seconds, 0, duration);
    if (wavesurferRef.current && isReady) {
      wavesurferRef.current.seekTo(nextTime / duration);
    } else if (nativeAudioFallbackRef.current && audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
    setCurrentTime(nextTime);
  };

  // Draw hover overlay on canvas: between playhead and mouse
  const drawHoverOverlay = () => {
    const canvas = hoverCanvasRef.current;
    const ws = wavesurferRef.current;
    if (!canvas || !ws) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const hx = hoverXRef.current;
    if (hx < 0) return;
    const dur = ws.getDuration();
    if (!dur) return;
    const playedX = (ws.getCurrentTime() / dur) * w;
    const mouseX = hx * w;
    if (mouseX > playedX) {
      ctx.fillStyle = 'rgba(192,57,43,0.25)';
      ctx.fillRect(playedX, 0, mouseX - playedX, h);
    }
  };

  useEffect(() => {
    if (!audioUrl || loading) return;
    const sessionKey = `${versionId}:${audioUrl}`;
    if (waveSessionKeyRef.current !== sessionKey) {
      if (gestureAudioRef.current) {
        gestureAudioRef.current.pause();
        gestureAudioRef.current.removeAttribute('src');
        gestureAudioRef.current.load();
        gestureAudioRef.current = null;
      }
      waveSessionKeyRef.current = sessionKey;
      loopSongRef.current = false;
      setIsLooping(false);
      waveAutoRetryUsedRef.current = false;
      playRequestedRef.current = false;
    }
    waveLoadIdRef.current += 1;
    startWaveformLoadRef.current = null;
    audioLoadedRef.current = false;
    setIsReady(false);
    setWaveErr(null);
    setIsPlaying(playRequestedRef.current);
    setIsRetryingWave(playRequestedRef.current && waveAutoRetryUsedRef.current);
    setDuration(0);

    let attempts = 0;
    let cancelled = false;
    let containerTimer: ReturnType<typeof setTimeout> | null = null;

    const tryInit = () => {
      if (cancelled) return;
      if (waveformRef.current) {
        void initWaveSurfer(waveformRef.current, audioUrl).catch(error => {
          if (cancelled) return;
          gestureAudioRef.current?.pause();
          playRequestedRef.current = false;
          setIsPlaying(false);
          setIsRetryingWave(false);
          setWaveErr(error instanceof Error ? error.message : 'Waveform could not initialize. Try again.');
        });
      } else if (attempts++ < 20) {
        containerTimer = setTimeout(tryInit, 50);
      } else {
        gestureAudioRef.current?.pause();
        playRequestedRef.current = false;
        setIsPlaying(false);
        setIsRetryingWave(false);
        setWaveErr('Waveform could not initialize. Try again.');
      }
    };

    const debounceTimer = setTimeout(tryInit, 80);

    return () => {
      cancelled = true;
      clearTimeout(debounceTimer);
      if (containerTimer) clearTimeout(containerTimer);
      clearWaveTimers();
      waveLoadIdRef.current += 1;
      startWaveformLoadRef.current = null;
      audioLoadedRef.current = false;
      stopPlayback(true);
      if (gestureAudioRef.current) {
        gestureAudioRef.current.removeAttribute('src');
        gestureAudioRef.current.load();
        gestureAudioRef.current = null;
      }
      if (wavesurferRef.current) {
        try { wavesurferRef.current.destroy(); } catch {}
        wavesurferRef.current = null;
      }
      nativeAudioCleanupRef.current?.();
      nativeAudioCleanupRef.current = null;
      nativeAudioFallbackRef.current = false;
      if (nativeAudioRef.current) {
        try {
          nativeAudioRef.current.pause();
          nativeAudioRef.current.removeAttribute('src');
          nativeAudioRef.current.load();
        } catch {}
        nativeAudioRef.current = null;
      }
      if (audioRef.current) {
        try {
          audioRef.current.removeAttribute('src');
          audioRef.current.load();
        } catch {}
        audioRef.current = null;
      }
      if (analyserAudioRef.current) {
        try {
          analyserAudioRef.current.pause();
          analyserAudioRef.current.src = '';
        } catch {}
        analyserAudioRef.current = null;
      }
      precomputedFreqRef.current = null;
      reactivePlayingRef.current = false;
      stopReactiveDrawing();
      if (reactiveAudioContextRef.current) {
        void reactiveAudioContextRef.current.close();
        reactiveAudioContextRef.current = null;
      }
      reactiveSourceRef.current = null;
      reactiveSourceElementRef.current = null;
      reactiveAnalyserRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, versionId, waveReloadNonce, loading]);

  async function loadTasks() {
    const payload = await fetchJsonWithTimeout<{ tasks: Task[] }>(
      `/api/songs/${songId}/tasks`,
      { cache: 'no-store' },
      'tasks'
    );

    if (!Array.isArray(payload?.tasks)) {
      throw new Error('Could not load tasks.');
    }

    setTasks(payload.tasks);
  }

  async function addTask() {
    if (!newTaskText.trim()) return;
    const res = await fetch('/api/tasks/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ songId, description: newTaskText.trim() }),
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      showStatusToast(
        payload && typeof payload.error === 'string'
          ? payload.error
          : 'Could not add task.'
      );
      return;
    }
    setNewTaskText('');
    await loadTasks();
    showStatusToast('Task added');
  }

  async function toggleTask(task: Task) {
    const next = task.status === 'pending' ? 'completed' : 'pending';
    await fetch(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    await loadTasks();
    showStatusToast(next === 'completed' ? 'Task completed' : 'Task moved back to pending');
  }

  async function deleteTask(taskId: string) {
    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
    await loadTasks();
    showStatusToast('Task removed');
  }

  async function saveTaskEdit(taskId: string) {
    if (!editingTaskText.trim()) return;
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: editingTaskText.trim() }),
    });
    setEditingTaskId(null);
    await loadTasks();
    showStatusToast('Task updated');
  }

  function handleTaskDragStart(taskId: string) {
    dragTaskId.current = taskId;
  }

  function handleTaskDragOver(e: React.DragEvent, overId: string) {
    e.preventDefault();
    setDragOverTaskId(overId);
  }

  async function handleTaskDrop(droppedOnId: string) {
    const fromId = dragTaskId.current;
    if (!fromId || fromId === droppedOnId) { setDragOverTaskId(null); return; }
    const pending = tasks.filter(t => t.status === 'pending');
    const fromIdx = pending.findIndex(t => t.id === fromId);
    const toIdx = pending.findIndex(t => t.id === droppedOnId);
    if (fromIdx === -1 || toIdx === -1) { setDragOverTaskId(null); return; }
    const reordered = [...pending];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    setTasks([...reordered, ...tasks.filter(t => t.status === 'completed')]);
    setDragOverTaskId(null);
    dragTaskId.current = null;
    await fetch('/api/tasks/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: reordered.map(t => t.id) }),
    });
  }

  const toggleAction = async (action: Action) => {
    const newStatus = getNextActionStatus(action.status);
    await fetch(`/api/actions/${action.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: newStatus,
        ...(newStatus !== 'done' ? { resolvedInVersionId: null } : {}),
      }),
    });
    await loadActions();
    showStatusToast(getActionStatusToast(newStatus));
  };

  const resolveActionInCurrentVersion = async (action: Action) => {
    const response = await fetch(`/api/actions/${action.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resolvedInVersionId: versionId }),
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      showStatusToast(
        payload && typeof payload.error === 'string'
          ? payload.error
          : 'Could not mark this action as resolved in this version.'
      );
      return;
    }

    await loadActions();
    showStatusToast('Action resolved in this version');
  };

  const commentTriggerRef = useRef<HTMLButtonElement | null>(null);
  const startCommentAtCurrentTime = (event: React.MouseEvent<HTMLButtonElement>) => {
    commentTriggerRef.current = event.currentTarget;
    if (commentDraftDirtyRef.current && !confirmDiscardCommentDraft()) return;
    const timestamp = duration > 0 ? clamp(currentTime, 0, duration) : Math.max(0, currentTime);
    const nearbyThread = threads.find(thread => Math.abs(thread.timestamp_seconds - timestamp) < 2) ?? null;

    pauseForComment();
    setShowMobileWorkspaceSwitcher(false);
    setCommentError(null);
    setReplyError(null);
    setNewComment('');
    setReplyText('');
    setPendingTimestamp(timestamp);
    pendingTimestampRef.current = timestamp;
    setNearbyThreadId(nearbyThread?.id ?? null);
    setSelectedThreadId(nearbyThread?.id ?? null);
    setCommentsSurfaceOpen(true);
  };

  const useCurrentCommentTime = () => {
    const timestamp = duration > 0 ? clamp(currentTime, 0, duration) : Math.max(0, currentTime);
    setPendingTimestamp(timestamp);
    pendingTimestampRef.current = timestamp;
    setNearbyThreadId(null);
    setSelectedThreadId(null);
    setCommentError(null);
  };

  const cancelNewComment = () => {
    const trigger = commentTriggerRef.current;
    if (commentsOverlayMode && trigger && !commentsSurfaceRef.current?.contains(trigger)) {
      closeCommentsSurface();
    }
    requestAnimationFrame(() => trigger?.focus());
    setPendingTimestamp(null);
    pendingTimestampRef.current = null;
    setNearbyThreadId(null);
    setNewComment('');
    setCommentError(null);
  };

  const replyToNearbyThread = () => {
    setPendingTimestamp(null);
    pendingTimestampRef.current = null;
    setNearbyThreadId(null);
    setNewComment('');
    setCommentError(null);
    setReplyError(null);
  };

  const startSeparateComment = () => {
    setNearbyThreadId(null);
    setSelectedThreadId(null);
    setCommentError(null);
  };

  const showThreadIndex = () => {
    if (replyText.trim() && !confirmDiscardCommentDraft()) return;
    setSelectedThreadId(null);
    setReplyText('');
    setReplyError(null);
  };

  const submitThread = async () => {
    const ts = pendingTimestampRef.current;
    const commentText = newComment.trim();
    if (!commentText || ts === null || posting) return;
    if (!identity) {
      setCommentError('We could not confirm which account is posting this comment. Refresh the page and try again.');
      return;
    }

    const optimisticSequence = ++optimisticCommentCounterRef.current;
    const optimisticThreadId = `optimistic-thread-${optimisticSequence}`;
    const optimisticCommentId = `optimistic-comment-${optimisticSequence}`;
    const optimisticThread: Thread = {
      id: optimisticThreadId,
      timestamp_seconds: ts,
      created_by: identity,
      created_at: new Date().toISOString(),
      comments: [{
        id: optimisticCommentId,
        author: identity,
        author_user_id: currentUserId,
        author_avatar_url: avatarUrl,
        body: commentText,
        created_at: new Date().toISOString(),
        delivery_status: 'sending',
      }],
    };

    setCommentError(null);
    setNewComment('');
    setPendingTimestamp(null);
    pendingTimestampRef.current = null;
    setNearbyThreadId(null);
    setSelectedThreadId(optimisticThreadId);
    setThreads(prev => sortThreadsByTimestamp([...prev, optimisticThread]));
    triggerCommentAnimation(optimisticCommentId);
    setPosting(true);
    try {
      const res = await fetch('/api/threads/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionId, songId, timestamp: ts, commentText }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          payload && typeof payload.error === 'string'
            ? payload.error
            : 'Could not save comment.'
        );
      }

      const { threadId, commentId, thread } = payload;
      setThreads(prev => {
        const withoutOptimistic = prev.filter(existing => existing.id !== optimisticThreadId);
        if (thread && typeof thread === 'object') {
          const canonicalThread = thread as Thread;
          return sortThreadsByTimestamp([
            ...withoutOptimistic.filter(existing => existing.id !== canonicalThread.id),
            canonicalThread,
          ]);
        }

        return sortThreadsByTimestamp([
          ...withoutOptimistic,
          {
            ...optimisticThread,
            id: threadId,
            comments: optimisticThread.comments.map(comment => ({
              ...comment,
              id: commentId ?? comment.id,
              delivery_status: undefined,
            })),
          },
        ]);
      });
      setSelectedThreadId(threadId);
      triggerCommentAnimation(commentId ?? null);
      showStatusToast('Comment posted');
      void loadThreads().catch(reloadError => {
        console.error('Reload threads error:', reloadError);
      });
    } catch (error) {
      console.error('Create thread error:', error);
      setThreads(prev => prev.filter(existing => existing.id !== optimisticThreadId));
      setSelectedThreadId(null);
      setNewComment(commentText);
      setPendingTimestamp(ts);
      pendingTimestampRef.current = ts;
      setCommentError(error instanceof Error ? error.message : 'Could not save comment. Your draft is still here.');
    } finally {
      setPosting(false);
    }
  };

  const submitReply = async (threadId: string) => {
    const commentText = replyText.trim();
    if (!commentText || posting) return;
    const optimisticSequence = ++optimisticCommentCounterRef.current;
    const optimisticCommentId = `optimistic-reply-${optimisticSequence}`;
    const optimisticComment: Comment = {
      id: optimisticCommentId,
      author: identity,
      author_user_id: currentUserId,
      author_avatar_url: avatarUrl,
      body: commentText,
      created_at: new Date().toISOString(),
      delivery_status: 'sending',
    };

    setReplyError(null);
    setReplyText('');
    setThreads(prev => prev.map(thread => (
      thread.id === threadId
        ? { ...thread, comments: [...thread.comments, optimisticComment] }
        : thread
    )));
    triggerCommentAnimation(optimisticCommentId);
    setPosting(true);
    try {
      const res = await fetch('/api/threads/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, songId, versionId, text: commentText }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          payload && typeof payload.error === 'string' ? payload.error : 'Could not post reply.'
        );
      }
      setThreads(prev => prev.map(thread => (
        thread.id === threadId
          ? {
              ...thread,
              comments: thread.comments.map(comment => (
                comment.id === optimisticCommentId
                  ? { ...comment, id: payload?.commentId ?? comment.id, delivery_status: undefined }
                  : comment
              )),
            }
          : thread
      )));
      triggerCommentAnimation(payload?.commentId ?? null);
      void loadThreads().catch(reloadError => {
        console.error('Reload threads error:', reloadError);
      });
    } catch (error) {
      console.error('Reply error:', error);
      setThreads(prev => prev.map(thread => (
        thread.id === threadId
          ? { ...thread, comments: thread.comments.filter(comment => comment.id !== optimisticCommentId) }
          : thread
      )));
      setReplyText(commentText);
      setReplyError(error instanceof Error ? error.message : 'Could not post reply. Your draft is still here.');
    } finally {
      setPosting(false);
    }
  };

  const submitAction = async () => {
    if (!actionText.trim()) return;

    if (editingActionId) {
      const response = await fetch(`/api/actions/${editingActionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: actionText.trim(),
          status: actionStatus,
          assignedToUserId: actionAssignedToUserId || null,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        showStatusToast(
          payload && typeof payload.error === 'string'
            ? payload.error
            : 'Could not update action.'
        );
        return;
      }
    } else if (actionModalCommentId) {
      const response = await fetch('/api/actions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commentId: actionModalCommentId,
          songId,
          description: actionText.trim(),
          status: actionStatus,
          assignedToUserId: actionAssignedToUserId || null,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        showStatusToast(
          payload && typeof payload.error === 'string'
            ? payload.error
            : 'Could not create action.'
        );
        return;
      }
    }

    setActionModalCommentId(null);
    setEditingActionId(null);
    setActionText('');
    setActionStatus('open');
    setActionAssignedToUserId('');
    await loadActions();
    showStatusToast(editingActionId ? 'Action updated' : 'Action saved');
  };

  const saveLabelEdit = async () => {
    if (!version) return;
    const trimmed = labelDraft.trim();
    if (trimmed === (version.label ?? '')) {
      setEditingLabel(false);
      return;
    }
    const response = await fetch(`/api/versions/${version.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: trimmed || null }),
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      showStatusToast(
        payload && typeof payload.error === 'string'
          ? payload.error
          : 'Could not update version label.'
      );
      return;
    }

    setEditingLabel(false);
    const updatedVersion = payload?.version && typeof payload.version === 'object'
      ? payload.version as Version
      : { ...version, label: trimmed || null };

    setVersion(updatedVersion);
    setVersions(prev => prev.map(item => (
      item.id === version.id
        ? {
            ...item,
            label: updatedVersion.label ?? null,
            display_name: updatedVersion.display_name ?? getVersionDisplayLabel(updatedVersion),
          }
        : item
    )));
    // Refresh versions list for the switcher
    const versionsResponse = await fetch(`/api/songs/${songId}/versions`, { cache: 'no-store' });
    const versionsPayload = await versionsResponse.json().catch(() => null);
    if (versionsResponse.ok && Array.isArray(versionsPayload?.versions)) {
      setVersions(versionsPayload.versions);
      versionsRef.current = versionsPayload.versions;
    }
  };

  const seekToThread = (thread: Thread) => {
    const replacesDraft = thread.id !== selectedThreadId || pendingTimestamp !== null;
    if (replacesDraft && !confirmDiscardCommentDraft()) return;
    setSelectedThreadId(thread.id);
    setPendingTimestamp(null);
    pendingTimestampRef.current = null;
    setNearbyThreadId(null);
    setNewComment('');
    setCommentError(null);
    if (thread.id !== selectedThreadId) {
      setReplyText('');
      setReplyError(null);
    }
    setShowMobileWorkspaceSwitcher(false);
    setCommentsSurfaceOpen(true);
    seekToTime(thread.timestamp_seconds);
  };

  async function copyThreadLink(threadId: string) {
    if (typeof window === 'undefined') return;

    const url = new URL(window.location.href);
    url.searchParams.set('threadId', threadId);

    try {
      await navigator.clipboard.writeText(url.toString());
      setThreadLinkCopied(true);
      window.setTimeout(() => setThreadLinkCopied(false), 1800);
    } catch (error) {
      console.error('Failed to copy thread link:', error);
    }
  }

  async function copyThreadTimestamp(timestampSeconds: number) {
    try {
      await navigator.clipboard.writeText(formatTimestamp(Math.floor(timestampSeconds)));
      setTimestampCopied(true);
      window.setTimeout(() => setTimestampCopied(false), 1800);
    } catch (error) {
      console.error('Failed to copy timestamp:', error);
    }
  }

  function handleVersionFilePicked(file?: File) {
    if (!file) return;

    const validationError = validateAudioFile(file);
    if (validationError) {
      setVersionUploadError(validationError);
      setPendingVersionFile(null);
      setShowUploadVersionModal(true);
      return;
    }

    setPendingVersionFile(file);
    setVersionUploadError('');
    setVersionUploadProgress(0);
    setNewVersionLabel('');
    setNewVersionNotes('');
    setShowUploadVersionModal(true);
  }

  async function uploadNewVersion() {
    if (!pendingVersionFile || !identity) return;
    let createdVersionId: string | null = null;

    setUploadingVersion(true);
    setVersionUploadError('');
    setVersionUploadProgress(0);

    try {
      const res = await fetch('/api/versions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songId,
          fileName: pendingVersionFile.name,
          fileSize: pendingVersionFile.size,
          fileType: pendingVersionFile.type,
          label: newVersionLabel.trim() || null,
          notes: newVersionNotes.trim() || null,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.uploadUrl || !data.versionId || !data.uploadContentType) {
        const limitType = getPlanLimitType(data);
        if (limitType) throw new PlanLimitError(limitType);
        throw new Error(getUploadErrorMessage(data.error));
      }
      createdVersionId = data.versionId;

      await uploadAudioToSignedUrl({
        file: pendingVersionFile,
        uploadUrl: data.uploadUrl,
        contentType: data.uploadContentType,
        onProgress: (loaded, total) => setVersionUploadProgress(Math.round((loaded / total) * 100)),
      });

      await finalizeUploadedVersion(data.versionId);
      await verifyUploadedVersion(data.versionId);

      setShowUploadVersionModal(false);
      setPendingVersionFile(null);
      setNewVersionLabel('');
      setNewVersionNotes('');
      showStatusToast('Version uploaded');
      navigateFromReview(`/songs/${songId}/versions/${data.versionId}`);
    } catch (error) {
      if (createdVersionId) {
        await fetch(`/api/versions/${createdVersionId}/finalize`, { method: 'DELETE' }).catch(() => null);
      }
      if (isPlanLimitError(error)) {
        setShowUploadVersionModal(false);
        setShowStorageLimit(true);
      }
      setVersionUploadError(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    } finally {
      setUploadingVersion(false);
    }
  }

  function openEditAction(action: Action) {
    setEditingActionId(action.id);
    setActionModalCommentId(action.comment_id);
    setActionText(action.description);
    setActionStatus(action.status);
    setActionAssignedToUserId(action.assigned_to_user_id ?? '');
  }

  if (loading) return <VersionPageSkeleton />;

  if (initError || bootstrapError) {
    const isWorkspaceAccessDenied = initError?.status === 403;

    return (
      <div className={styles.loading}>
        <div className={styles.initErrorCard}>
          <h1 className={styles.initErrorTitle}>
            {isWorkspaceAccessDenied
              ? 'You do not have access to this song from this workspace'
              : 'This version did not finish loading'}
          </h1>
          <p className={styles.initErrorText}>
            {isWorkspaceAccessDenied
              ? 'Switch to the workspace where this song was shared, then open this link again.'
              : initError?.message ?? bootstrapError}
          </p>
          <div className={styles.initErrorActions}>
            {!isWorkspaceAccessDenied && (
              <button
                type="button"
                className={styles.waveRetryBtn}
                onClick={() => setInitialLoadNonce(count => count + 1)}
              >
                Retry
              </button>
            )}
            <button
              type="button"
              className={styles.songsBtn}
              onClick={() => router.push('/dashboard')}
            >
              Back to songs
            </button>
          </div>
        </div>
      </div>
    );
  }

  const thisVersionActions = actions.filter(action => action.song_version_id === versionId);
  const allVersionActions = actions;
  const activeActionsForTab = actionsTab === 'all_versions' ? allVersionActions : thisVersionActions;
  const openActionCount = activeActionsForTab.filter(a => isOpenAction(a.status)).length;
  const unresolvedActions = activeActionsForTab.filter(action => action.status !== 'done');
  const resolvedHereActions = activeActionsForTab.filter(action => action.resolved_in_version_id === versionId);
  const filteredActions = activeActionsForTab.filter(action => {
    if (actionFilter === 'all') return true;
    if (actionFilter === 'open') return isOpenAction(action.status);
    if (actionFilter === 'done') return action.status === 'done';
    return currentUserId ? action.assigned_to_user_id === currentUserId : false;
  });
  const orderedActions = [
    ...filteredActions.filter(action => action.status !== 'done'),
    ...filteredActions.filter(action => action.status === 'done'),
  ];
  const versionMeta = [
    version?.created_by ? `Uploaded by ${version.created_by}` : null,
    version?.created_at ? formatVersionDate(version.created_at) : null,
    duration > 0 ? formatTimestamp(Math.floor(duration)) : null,
  ].filter(Boolean);
  const versionNotes = version?.notes?.trim() || '';

  function openActionSource(action: Action) {
    const targetVersionId = action.song_version_id ?? versionId;
    const nextParams = new URLSearchParams();
    nextParams.set('focus', 'actions');
    nextParams.set('actionsTab', 'all_versions');
    nextParams.set('actionFilter', actionFilter);
    if (action.comments?.thread_id) {
      nextParams.set('thread', action.comments.thread_id);
    }

    const targetPath = `/songs/${songId}/versions/${targetVersionId}?${nextParams.toString()}`;

    if (targetVersionId !== versionId) {
      navigateFromReview(targetPath);
      return;
    }

    setActionsTab('all_versions');
    if (action.comments?.thread_id) {
      const thread = threads.find(item => item.id === action.comments?.thread_id);
      if (thread) {
        seekToThread(thread);
      } else {
        setSelectedThreadId(action.comments.thread_id);
      }
    }
    window.requestAnimationFrame(() => {
      actionsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const shareButton = (
    <button
      type="button"
      className={`${styles.shareBtn} ${song?.is_public ? styles.shareBtnActive : ''}`}
      onClick={() => setShowShareModal(true)}
      title="Share song"
    >
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
        <circle cx="10.5" cy="2.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
        <circle cx="2.5" cy="6.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
        <circle cx="10.5" cy="10.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
        <path d="M4 5.8l5-2.6M4 7.2l5 2.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
      Share
    </button>
  );

  return (
    <div className={`${styles.page} ${commentsSurfaceOpen && commentsOverlayMode ? styles.pageCommentsOpen : ''}`}>
      <BetaBanner />

      <div className={styles.reviewWorkspace}>

      {/* ── Hero ── */}
      <div
        ref={heroRef}
        className={styles.hero}
        style={song?.image_url ? {
          backgroundImage: `url(${song.image_url})`,
        } : undefined}
      >
        {visualizerEnabled && (
        <canvas
          ref={mobileReactiveCanvasRef}
          className={styles.heroReactiveCanvasMobile}
          width={1600}
          height={560}
          aria-hidden="true"
        />
        )}
        {/* Gradient overlay so text is always readable */}
        <div ref={heroOverlayRef} className={styles.heroOverlay}>
          {visualizerEnabled && (
          <canvas
            ref={desktopReactiveCanvasRef}
            className={styles.heroReactiveCanvasDesktop}
            width={1600}
            height={560}
            aria-hidden="true"
          />
          )}

          {/* Nav row */}
          <div className={styles.heroNav}>
            <button className={styles.songsBtn} onClick={() => navigateFromReview('/dashboard')}>← Songs</button>
            <div className={styles.heroNavRight}>
              {shareButton}
              <div className={styles.avatar} title={identity || 'User'} aria-label={identity || 'User'}>
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" />
                ) : (
                  identity?.[0]?.toUpperCase()
                )}
              </div>
            </div>
          </div>

          <div className={styles.heroActionRow}>
            {version?.file_path && (
              <a
                className={`${styles.changeVersionBtn} ${styles.downloadBtn}`}
                href={`/api/media/audio/${encodeURIComponent(versionId)}?download=1`}
                download
                title="Download the audio file for this version"
                aria-label="Download the audio file for this version"
              >
                ↓
              </a>
            )}
            {versions.length > 1 && (
              <button className={styles.changeVersionBtn} onClick={() => setShowVersionModal(true)}>
                Change Version
              </button>
            )}
            <button className={styles.uploadBtn} onClick={() => versionFileInputRef.current?.click()}>
              ↑ Upload new version
            </button>
          </div>

          {/* Main hero content */}
          <div ref={heroContentRef} className={styles.heroContent}>
            {visualizerEnabled && (
            <canvas
              ref={mobileReactiveStripRef}
              className={styles.mobileReactiveStrip}
              width={1200}
              height={180}
              style={{ width: `${mobileReactiveStripWidth}px` }}
              aria-hidden="true"
            />
            )}

            {/* Left: title, controls, waveform */}
            <div className={styles.heroLeft}>
              <div className={styles.heroMeta}>
                {version && (
                  editingLabel ? (
                    <input
                      className={styles.heroBadgeInput}
                      value={labelDraft}
                      autoFocus
                      placeholder={`v${version.version_number}`}
                      onChange={e => setLabelDraft(e.target.value)}
                      onBlur={saveLabelEdit}
                      onKeyDown={e => {
                        if (e.key === 'Enter') saveLabelEdit();
                        if (e.key === 'Escape') setEditingLabel(false);
                      }}
                    />
                  ) : (
                    <span
                      className={styles.heroBadge}
                      title="Double-click to rename"
                      onDoubleClick={() => { setLabelDraft(version.label ?? ''); setEditingLabel(true); }}
                    >
                      {version.display_name || getVersionDisplayLabel(version)}
                      <span
                        className={styles.heroBadgeEdit}
                        role="button"
                        tabIndex={0}
                        onClick={event => {
                          event.stopPropagation();
                          setLabelDraft(version.label ?? '');
                          setEditingLabel(true);
                        }}
                        onKeyDown={event => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            event.stopPropagation();
                            setLabelDraft(version.label ?? '');
                            setEditingLabel(true);
                          }
                        }}
                      >
                        ✎
                      </span>
                    </span>
                  )
                )}
              </div>
              <h1 className={styles.heroTitle}>{song?.title}</h1>
              {artistName && <p className={styles.heroArtist}>{artistName}</p>}
              {versionMeta.length > 0 && (
                <div className={styles.heroVersionMeta}>
                  {versionMeta.map((item, index) => (
                    <span key={`${item}-${index}`}>{item}</span>
                  ))}
                </div>
              )}
              {versionNotes && (
                <div className={styles.heroVersionNotes}>
                  <span className={styles.heroVersionNotesLabel}>Version note</span>
                  <p className={styles.heroVersionNotesText}>{versionNotes}</p>
                </div>
              )}
            </div>{/* /heroLeft */}


              <div className={styles.heroControls}>
                <button
                  type="button"
                  className={styles.heroPlayBtn}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  onClick={handlePlaybackToggle}
                  disabled={isPlaying && !isReady}
                >
                  {isPlaying
                    ? <svg width="20" height="20" viewBox="0 0 20 20" fill="white"><rect x="3" y="2" width="5" height="16" rx="1.5"/><rect x="12" y="2" width="5" height="16" rx="1.5"/></svg>
                    : <svg width="20" height="20" viewBox="0 0 20 20" fill="white"><path d="M4 2l14 8-14 8z"/></svg>
                  }
                </button>
                <span className={styles.heroTime}>
                  {formatTimestamp(Math.floor(currentTime))}
                  <span className={styles.heroTimeSep}> / </span>
                  {formatTimestamp(Math.floor(duration))}
                </span>
                <button
                  type="button"
                  className={styles.heroTransportBtn}
                  aria-label="Play from Start"
                  title="Play from Start"
                  onClick={handlePlayFromStart}
                  disabled={!audioUrl || loading || (isPlaying && !isReady)}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 5v14M19 5 9 12l10 7V5Z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={styles.heroTransportBtn}
                  aria-label="Loop Song"
                  aria-pressed={isLooping}
                  title={isLooping ? 'Loop Song: on' : 'Loop Song: off'}
                  onClick={handleLoopSong}
                  disabled={!audioUrl || loading}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" />
                  </svg>
                </button>
                {!isReady && audioUrl && !waveErr && isPlaying && (
                  <span className={styles.loadingWave}>
                    {isRetryingWave ? 'Retrying…' : 'Loading…'}
                  </span>
                )}
                {waveErr && (
                  <span className={styles.waveStatus}>
                    <span className={styles.waveErrMsg}>⚠ {waveErr}</span>
                    {!isRetryingWave && (
                      <button
                        type="button"
                        className={styles.waveRetryBtn}
                        onClick={waveErr.startsWith('Playback ') ? handlePlaybackToggle : () => retryWaveform('manual')}
                      >
                        Retry
                      </button>
                    )}
                  </span>
                )}
              </div>

            {/* Right: artwork */}
            <div className={styles.heroArtwork}>
              {song?.image_url ? (
                <img
                  src={song.image_url}
                  alt={song.title}
                  className={styles.heroArtworkImg}
                  onLoad={() => queueReactiveCanvasRefresh()}
                />
              ) : (
                <div className={styles.heroArtworkPlaceholder}>
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <circle cx="24" cy="24" r="12" stroke="rgba(255,255,255,0.2)" strokeWidth="2"/>
                    <circle cx="24" cy="24" r="4" fill="rgba(255,255,255,0.2)"/>
                  </svg>
                </div>
              )}
              <label className={styles.heroArtworkUpload} title="Upload cover art">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
                      window.alert('Choose a JPEG, PNG, or WebP image that is 5MB or smaller.');
                      e.target.value = '';
                      return;
                    }
                    const fd = new FormData();
                    fd.append('songId', songId);
                    fd.append('file', file);
                    try {
                      const res = await fetch('/api/songs/upload-image', { method: 'POST', body: fd });
                      if (!res.ok) {
                        const body = await res.json().catch(() => null);
                        console.error('Image upload failed', body);
                        window.alert(body?.error || 'That image could not be uploaded. Please try again.');
                        return;
                      }
                      const { imageUrl } = await res.json();
                      setSong(prev => prev ? { ...prev, image_url: imageUrl } : prev);
                      songImageRef.current = imageUrl;
                    } catch (uploadErr) {
                      console.error('Image upload error:', uploadErr);
                      window.alert('That image could not be uploaded. Please try again.');
                    }
                  }}
                />
                <span>Replace image</span>
              </label>
            </div>



            {/* Waveform — direct child of heroContent, full width below on mobile */}
            <div className={styles.heroWaveform}>
                <div
                  ref={waveformWrapRef}
                  className={styles.waveformWrap}
                  onMouseMove={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    hoverXRef.current = (e.clientX - rect.left) / rect.width;
                    drawHoverOverlay();
                  }}
                  onMouseLeave={() => {
                    hoverXRef.current = -1;
                    const canvas = hoverCanvasRef.current;
                    if (canvas) canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
                  }}
                >
                  <div
                    ref={waveformRef}
                    className={styles.waveform}
                    style={{ height: 80, minHeight: 80 }}
                    role="slider"
                    tabIndex={0}
                    aria-label="Song position"
                    aria-valuemin={0}
                    aria-valuemax={Math.max(0, Math.floor(duration))}
                    aria-valuenow={Math.max(0, Math.floor(currentTime))}
                    aria-valuetext={`${formatTimestamp(Math.floor(currentTime))} of ${formatTimestamp(Math.floor(duration))}`}
                    onKeyDown={event => {
                      let nextTime: number | null = null;
                      const step = event.shiftKey ? 10 : 5;
                      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') nextTime = currentTime - step;
                      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') nextTime = currentTime + step;
                      if (event.key === 'Home') nextTime = 0;
                      if (event.key === 'End') nextTime = duration;
                      if (nextTime === null) return;
                      event.preventDefault();
                      seekToTime(nextTime);
                    }}
                  />
                  <canvas
                    ref={hoverCanvasRef}
                    className={styles.hoverCanvas}
                    width={1200}
                    height={80}
                    style={{ pointerEvents: 'none' }}
                  />
                  {isReady && duration > 0 && (
                    <div className={styles.markers}>
                      {threads.map((thread, i) => (
                        <button
                          key={thread.id}
                          className={`${styles.marker} ${selectedThreadId === thread.id ? styles.markerActive : ''}`}
                          style={{ left: `${(thread.timestamp_seconds / duration) * 100}%`, background: MARKER_COLORS[i % MARKER_COLORS.length] }}
                          onClick={event => {
                            event.stopPropagation();
                            seekToThread(thread);
                          }}
                          aria-label={`Open comment at ${formatTimestamp(thread.timestamp_seconds)}, ${thread.comments.length} message${thread.comments.length === 1 ? '' : 's'}`}
                          title={formatTimestamp(thread.timestamp_seconds)}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className={styles.waveformFooter}>
                  <p className={styles.waveHint}>
                    {audioLoadedRef.current ? 'Tap the waveform to seek through the track.' : 'Press play to load audio.'}
                  </p>
                  <div className={styles.waveformCommentActions}>
                    <button
                      type="button"
                      className={styles.commentsTriggerBtn}
                      onClick={() => {
                        setCommentsSurfaceOpen(true);
                        if (pendingTimestamp === null && !selectedThreadId) showThreadIndex();
                      }}
                    >
                      Comments <span>{threads.length}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.addCommentInlineBtn}
                      onClick={startCommentAtCurrentTime}
                    >
                      + Add comment at {formatTimestamp(Math.floor(currentTime))}
                    </button>
                  </div>
                </div>
            </div>

            {/* Where it's at: here only when comments are a drawer (narrow
                screens); on wide screens it heads the comments column. */}
            {handoff && commentsOverlayMode && (
              <div className={styles.heroHandoff}>
                <SongHandoff
                  songId={songId}
                  members={workspaceMembers}
                  value={handoff}
                  onChange={setHandoff}
                />
              </div>
            )}

          </div>{/* /heroContent */}

        </div>{/* /heroOverlay */}

        {/* Share modal */}
        {showShareModal && createPortal(
          <div className={styles.shareModalOverlay} onClick={closeShareDialog}>
            <div
              ref={shareDialogRef}
              className={styles.shareModal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="share-song-dialog-title"
              aria-describedby="share-song-dialog-description"
              tabIndex={-1}
              onClick={e => e.stopPropagation()}
            >
              <div className={styles.shareModalHeader}>
                <div>
                  <div className={styles.shareModalEyebrow}>Public Access</div>
                  <h2 id="share-song-dialog-title" className={styles.shareModalTitle}>Share Song</h2>
                  <div id="share-song-dialog-description" className={styles.shareModalSubtitle}>
                    Let anyone listen with a link — no account needed. Comments and version history stay private.
                  </div>
                </div>
                <button type="button" className={styles.shareModalClose} onClick={closeShareDialog} aria-label="Close share song dialog">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>

              <div className={styles.shareModalBody}>
                {!canManageSharing && (
                  <p className={styles.shareNote}>Only the workspace owner can change sharing settings.</p>
                )}
                {/* Toggle */}
                <div className={styles.shareToggleRow}>
                  <div>
                    <div className={styles.shareToggleName}>Public listen link</div>
                    <div className={styles.shareToggleDesc}>Anyone with the link can stream the latest version</div>
                  </div>
                  <button
                    className={`${styles.shareToggle} ${song?.is_public ? styles.shareToggleOn : ''}`}
                    disabled={shareToggling || !canManageSharing}
                    onClick={async () => {
                      if (!song || !canManageSharing) return;
                      setShareToggling(true);
                      try {
                        const res = await fetch(`/api/songs/${songId}/visibility`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ is_public: !song.is_public }),
                        });
                        if (res.ok) {
                          const json = await res.json();
                          setSong(prev => prev ? {
                            ...prev,
                            is_public: json.is_public ?? !prev.is_public,
                            public_comments_enabled: json.public_comments_enabled ?? false,
                          } : prev);
                        }
                      } finally {
                        setShareToggling(false);
                      }
                    }}
                    aria-label={song?.is_public ? 'Disable public link' : 'Enable public link'}
                  >
                    <span className={styles.shareToggleThumb} />
                  </button>
                </div>

                {/* Comments toggle — nested, only active when public */}
                <div className={`${styles.shareToggleRow} ${styles.shareToggleNested} ${!song?.is_public ? styles.shareToggleDisabled : ''}`}>
                  <div>
                    <div className={styles.shareToggleName}>Allow comments</div>
                    <div className={styles.shareToggleDesc}>Let listeners leave comments below the track</div>
                  </div>
                  <button
                    className={`${styles.shareToggle} ${song?.public_comments_enabled ? styles.shareToggleOn : ''}`}
                    disabled={shareToggling || !song?.is_public || !canManageSharing}
                    onClick={async () => {
                      if (!song || !song.is_public || !canManageSharing) return;
                      setShareToggling(true);
                      try {
                        const res = await fetch(`/api/songs/${songId}/visibility`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ public_comments_enabled: !song.public_comments_enabled }),
                        });
                        if (res.ok) {
                          const json = await res.json();
                          setSong(prev => prev ? {
                            ...prev,
                            is_public: json.is_public ?? prev.is_public,
                            public_comments_enabled: json.public_comments_enabled ?? false,
                          } : prev);
                        }
                      } finally {
                        setShareToggling(false);
                      }
                    }}
                    aria-label={song?.public_comments_enabled ? 'Disable comments' : 'Enable comments'}
                  >
                    <span className={styles.shareToggleThumb} />
                  </button>
                </div>
                {song?.is_public && (
                  <>
                    <div className={styles.shareLinkSection}>
                      <span className={styles.shareLinkLabel}>Listen link</span>
                      <div className={styles.shareLinkRow}>
                        <input
                          className={styles.shareLinkUrl}
                          type="text"
                          readOnly
                          value={shareUrl}
                          onFocus={e => e.target.select()}
                        />
                        <button
                          className={`${styles.shareCopyBtn} ${shareCopied ? styles.shareCopyBtnDone : ''}`}
                          onClick={() => {
                            void navigator.clipboard.writeText(shareUrl);
                            setShareCopied(true);
                            setTimeout(() => setShareCopied(false), 2000);
                          }}
                        >
                          {shareCopied ? '✓ Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <p className={styles.shareNote}>
                      Only the latest version is shared. Disable the link anytime to revoke access.
                    </p>

                    {/* Comment moderation — visible when comments enabled */}
                    {song?.public_comments_enabled && (
                      <div className={styles.shareModList}>
                        <span className={styles.shareLinkLabel}>
                          Public comments {publicComments.length > 0 ? `(${publicComments.length})` : ''}
                        </span>
                        {publicComments.length === 0 ? (
                          <p className={styles.shareModEmpty}>
                            {publicCommentsLoaded ? 'No comments yet.' : 'Loading…'}
                          </p>
                        ) : (
                          <ul className={styles.shareModItems}>
                            {publicComments.map(c => (
                              <li key={c.id} className={styles.shareModItem}>
                                <div className={styles.shareModItemBody}>
                                  <span className={styles.shareModAuthor}>{c.author_name}</span>
                                  <span className={styles.shareModText}>{c.body}</span>
                                </div>
                                {canManageSharing && <button
                                  className={styles.shareModDelete}
                                  title="Delete comment"
                                  aria-label={`Delete comment from ${c.author_name}`}
                                  onClick={async () => {
                                    const res = await fetch(`/api/songs/${songId}/public-comments/${c.id}`, { method: 'DELETE' });
                                    if (res.ok) setPublicComments(prev => prev.filter(x => x.id !== c.id));
                                  }}
                                >
                                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                                    <path d="M2 2l9 9M11 2l-9 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                                  </svg>
                                </button>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </>
                )}

                {canManageSharing && (
                  <Link href={`/songs/${songId}/sync`} className={`${styles.shareToggleRow} ${styles.shareSyncRow}`} onClick={closeShareDialog}>
                    <div>
                      <div className={styles.shareToggleName}>Sync pack</div>
                      <div className={styles.shareToggleDesc}>A private download page for music supervisors, with WAVs and clearance details</div>
                    </div>
                    <span className={styles.shareSyncArrow} aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>{/* /hero */}

        <VersionCommentsPanel
          topSlot={handoff && !commentsOverlayMode ? (
            <SongHandoff
              variant="panel"
              songId={songId}
              members={workspaceMembers}
              value={handoff}
              onChange={setHandoff}
            />
          ) : null}
          panelRef={commentsSurfaceRef}
          isCompact={commentsOverlayMode}
          isOpen={commentsSurfaceOpen}
          threads={threads}
          selectedThreadId={selectedThreadId}
          nearbyThreadId={nearbyThreadId}
          pendingTimestamp={pendingTimestamp}
          currentTime={currentTime}
          currentUserId={currentUserId}
          identity={identity}
          actions={actions}
          animatedCommentId={animatedCommentId}
          newComment={newComment}
          replyText={replyText}
          posting={posting}
          commentError={commentError}
          replyError={replyError}
          threadLinkCopied={threadLinkCopied}
          timestampCopied={timestampCopied}
          onClose={closeCommentsSurface}
          onStartComment={startCommentAtCurrentTime}
          onUseCurrentTime={useCurrentCommentTime}
          onChangeNewComment={value => { setNewComment(value); setCommentError(null); }}
          onSubmitThread={submitThread}
          onCancelNewComment={cancelNewComment}
          onSelectThread={seekToThread}
          onShowThreadIndex={showThreadIndex}
          onReplyNearby={replyToNearbyThread}
          onStartSeparateComment={startSeparateComment}
          onChangeReply={value => { setReplyText(value); setReplyError(null); }}
          onSubmitReply={submitReply}
          onCopyThreadTimestamp={copyThreadTimestamp}
          onCopyThreadLink={copyThreadLink}
          onMarkAsAction={(commentId, body) => {
            setActionModalCommentId(commentId);
            setEditingActionId(null);
            setActionText(body);
            setActionStatus('open');
            setActionAssignedToUserId('');
          }}
        />
        <div
          className={`${styles.commentsScrim} ${commentsSurfaceOpen ? styles.commentsScrimOpen : ''}`}
          onClick={closeCommentsSurface}
          aria-hidden="true"
        />
      </div>{/* /reviewWorkspace */}

      {/* Actions and song administration */}
      <div className={styles.body}>

        {/* Left: Actions */}
        <div ref={actionsPanelRef} className={styles.actionsPanel}>
          <div className={styles.actionsPanelHeader}>
            <div className={styles.sectionHeaderCopy}>
              <span className={styles.actionsPanelTitle}>ACTIONS</span>
              <span className={styles.sectionHeaderSubtle}>
                {actionsTab === 'all_versions'
                  ? 'Actions across the whole song history'
                  : 'Changes to make on this version'}
              </span>
            </div>
            <span className={styles.pendingBadge}>{openActionCount} open</span>
          </div>
          <div className={styles.actionTabRow}>
            {[
              { value: 'this_version', label: `This version (${thisVersionActions.length})` },
              { value: 'all_versions', label: `All versions (${allVersionActions.length})` },
            ].map(option => (
              <button
                key={option.value}
                className={`${styles.actionTab} ${actionsTab === option.value ? styles.actionTabActive : ''}`}
                onClick={() => setActionsTab(option.value as ActionsTab)}
              >
                {option.label}
              </button>
            ))}
          </div>
          {unresolvedActions.length > 0 && (
            <div className={styles.actionContextCard}>
              <strong>{unresolvedActions.length} unresolved</strong>
              <span>
                {actionsTab === 'all_versions'
                  ? 'Open and in-progress actions across the song are the work still waiting for attention.'
                  : 'Open and in-progress actions are the work still to listen for in this version.'}
              </span>
            </div>
          )}
          {resolvedHereActions.length > 0 && (
            <div className={styles.actionContextCard}>
              <strong>{resolvedHereActions.length} resolved here</strong>
              <span>These actions have been marked as resolved in the version you are reviewing now.</span>
            </div>
          )}
          <div className={styles.actionFilterRow}>
            {[
              { value: 'all', label: 'All' },
              { value: 'open', label: 'Open' },
              { value: 'done', label: 'Done' },
              { value: 'assigned_to_me', label: 'Assigned to me' },
            ].map(option => (
              <button
                key={option.value}
                className={`${styles.actionFilterPill} ${actionFilter === option.value ? styles.actionFilterPillActive : ''}`}
                onClick={() => setActionFilter(option.value as 'all' | 'open' | 'done' | 'assigned_to_me')}
              >
                {option.label}
              </button>
            ))}
          </div>
          {actions.length === 0 && <p className={styles.empty}>No actions yet. Turn a comment into an action when something needs following up.</p>}
          {actions.length > 0 && orderedActions.length === 0 && (
            <p className={styles.empty}>No actions match this filter right now.</p>
          )}
          {orderedActions.map(action => (
            <div key={action.id} className={`${styles.actionItem} ${action.status === 'done' ? styles.actionDone : ''}`}>
              <button
                className={`${styles.actionToggle} ${action.status === 'done' ? styles.actionToggleDone : action.status === 'in_progress' ? styles.actionToggleApproved : ''}`}
                onClick={() => toggleAction(action)}
                title={`Cycle status (${action.status})`}
              >
                {action.status === 'done' && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
                {action.status === 'in_progress' && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5h6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
              </button>
              <div className={styles.actionText}>
                <span className={`${styles.actionDesc} ${action.status === 'done' ? styles.actionDescDone : ''}`}>
                  {action.description}
                </span>
                <span className={styles.actionMeta}>
                  {action.suggested_by}
                  {actionsTab === 'all_versions' && action.song_version_label && (
                    <>
                      {' '}·{' '}
                      <button
                        type="button"
                        className={styles.actionLinkBtn}
                        onClick={() => openActionSource(action)}
                      >
                        {action.song_version_label}
                      </button>
                    </>
                  )}
                  {action.assigned_to_name && (
                    <> · Assigned to {action.assigned_to_name}</>
                  )}
                  {action.resolved_in_version_id === versionId && (
                    <> · Resolved in this version</>
                  )}
                  {action.resolved_in_version_id && action.resolved_in_version_id !== versionId && action.resolved_in_version_label && (
                    <> · Resolved in {action.resolved_in_version_label}</>
                  )}
                  {action.timestamp_seconds != null && (
                    <>
                      {' '}·{' '}
                      <button
                        type="button"
                        className={`${styles.actionLinkBtn} ${styles.actionTimestamp}`}
                        onClick={() => openActionSource(action)}
                      >
                        @ {formatTimestamp(action.timestamp_seconds)}
                      </button>
                    </>
                  )}
                  {actionsTab === 'all_versions' && !action.song_version_label && action.song_version_id && (
                    <> · Earlier version</>
                  )}
                </span>
                <div className={styles.actionControls}>
                  <span className={`${styles.actionStatusPill} ${action.status === 'in_progress' ? styles.actionStatusApproved : action.status === 'done' ? styles.actionStatusCompleted : ''}`}>
                    {getActionStatusLabel(action.status)}
                  </span>
                  {action.status !== 'done' && (
                    <button className={styles.actionResolveBtn} onClick={() => resolveActionInCurrentVersion(action)}>
                      Resolve in this version
                    </button>
                  )}
                  {action.status === 'done' && action.resolved_in_version_id === versionId && (
                    <span className={styles.actionResolvedBadge}>Resolved in this version</span>
                  )}
                  <button className={styles.actionEditBtn} onClick={() => openEditAction(action)}>
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Song Admin */}
        <div className={styles.adminPanel}>
          <div className={styles.adminPanelHeader}>
            <div className={styles.sectionHeaderCopy}>
              <span className={styles.adminPanelTitle}>SONG ADMIN</span>
              <span className={styles.sectionHeaderSubtle}>Practical tasks for this song</span>
            </div>
            {tasks.filter(t => t.status === 'pending').length > 0 && (
              <span className={styles.adminCount}>{tasks.filter(t => t.status === 'pending').length}</span>
            )}
          </div>

          {/* Add task input */}
          <div className={styles.addTaskRow}>
            <input
              className={styles.addTaskInput}
              placeholder="Add a task…"
              value={newTaskText}
              onChange={e => setNewTaskText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addTask(); }}
            />
            <button className={styles.addTaskBtn} onClick={addTask} disabled={!newTaskText.trim()}>
              +
            </button>
          </div>

          {/* Pending tasks */}
          <div className={styles.taskList}>
            {tasks.filter(t => t.status === 'pending').length === 0 && (
              <p className={styles.taskEmpty}>No song admin tasks yet. Add one when there is something to chase.</p>
            )}
            {tasks.filter(t => t.status === 'pending').map(task => (
              <div
                key={task.id}
                className={`${styles.taskRow} ${dragOverTaskId === task.id ? styles.taskRowDragOver : ''}`}
                draggable
                onDragStart={() => handleTaskDragStart(task.id)}
                onDragOver={e => handleTaskDragOver(e, task.id)}
                onDrop={() => handleTaskDrop(task.id)}
                onDragLeave={() => setDragOverTaskId(null)}
              >
                <span className={styles.taskDragHandle}>⠿</span>
                <button className={styles.taskCircle} onClick={() => toggleTask(task)} title="Mark complete" />
                {editingTaskId === task.id ? (
                  <input
                    className={styles.taskEditInput}
                    value={editingTaskText}
                    autoFocus
                    onChange={e => setEditingTaskText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') saveTaskEdit(task.id);
                      if (e.key === 'Escape') setEditingTaskId(null);
                    }}
                    onBlur={() => saveTaskEdit(task.id)}
                  />
                ) : (
                  <span
                    className={styles.taskDesc}
                    onDoubleClick={() => { setEditingTaskId(task.id); setEditingTaskText(task.description); }}
                    title="Double-click to edit"
                  >
                    {task.description}
                  </span>
                )}
                <button className={styles.taskDeleteBtn} onClick={() => deleteTask(task.id)} title="Delete">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Completed tasks */}
          {tasks.filter(t => t.status === 'completed').length > 0 && (
            <div className={styles.completedSection}>
              <p className={styles.completedHeading}>
                COMPLETED <span className={styles.completedCount}>{tasks.filter(t => t.status === 'completed').length}</span>
              </p>
              {tasks.filter(t => t.status === 'completed').map(task => (
                <div key={task.id} className={`${styles.taskRow} ${styles.taskRowDone}`}>
                  <span className={styles.taskDragHandle} style={{ opacity: 0 }}>⠿</span>
                  <button className={`${styles.taskCircle} ${styles.taskCircleDone}`} onClick={() => toggleTask(task)} title="Mark pending">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1 4l2.5 2.5L7 1.5" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                  </button>
                  <span className={`${styles.taskDesc} ${styles.taskDescDone}`}>{task.description}</span>
                  <button className={styles.taskDeleteBtn} onClick={() => deleteTask(task.id)} title="Delete">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Action modal */}
      {(actionModalCommentId || editingActionId) && (
        <div className={styles.modalOverlay} onClick={closeActionDialog}>
          <div
            ref={actionDialogRef}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="song-action-dialog-title"
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
          >
            <h3 id="song-action-dialog-title" className={styles.modalTitle}>{editingActionId ? 'Edit Action' : 'Mark as Action'}</h3>
            <textarea
              className={styles.modalTextarea}
              value={actionText}
              onChange={e => setActionText(e.target.value)}
              rows={3}
              aria-label="Action description"
            />
            <select
              className={styles.modalInput}
              value={actionAssignedToUserId}
              onChange={e => setActionAssignedToUserId(e.target.value)}
              aria-label="Assign action to"
            >
              <option value="">Unassigned</option>
              {workspaceMembers.map(member => (
                <option key={member.userId} value={member.userId}>
                  {member.displayName}
                </option>
              ))}
            </select>
            <div className={styles.actionStateRow} role="group" aria-label="Action status">
              {(['open', 'in_progress', 'done'] as const).map(status => (
                <button
                  key={status}
                  className={`${styles.actionStateBtn} ${actionStatus === status ? styles.actionStateBtnActive : ''}`}
                  onClick={() => setActionStatus(status)}
                >
                  {getActionStatusLabel(status)}
                </button>
              ))}
            </div>
            <div className={styles.modalActions}>
              <button type="button" className={styles.cancelBtn} onClick={closeActionDialog}>Cancel</button>
              <button type="button" className={styles.postBtn} onClick={submitAction} disabled={!actionText.trim()}>
                {editingActionId ? 'Save changes' : 'Save Action'}
              </button>
            </div>
          </div>
        </div>
      )}

      {statusToast && <div className={styles.statusToast} role="status" aria-live="polite">{statusToast}</div>}

      {showUploadVersionModal && (
        <div className={styles.modalOverlay} onClick={closeUploadVersionDialog}>
          <div
            ref={uploadVersionDialogRef}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-version-dialog-title"
            aria-describedby="upload-version-dialog-help"
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
          >
            <h3 id="upload-version-dialog-title" className={styles.modalTitle}>Upload New Version</h3>
            {pendingVersionFile ? (
              <div className={styles.uploadMetaCard}>
                <strong>{pendingVersionFile.name}</strong>
                <span>{formatFileSize(pendingVersionFile.size)}</span>
              </div>
            ) : (
              <div className={styles.uploadMetaCard}>
                <strong>No file selected</strong>
                <span>Choose an MP3, WAV, M4A, FLAC, or OGG file.</span>
              </div>
            )}
            <input
              className={styles.modalInput}
              placeholder='Version label (optional, e.g. "Mix notes applied")'
              aria-label="Version label"
              value={newVersionLabel}
              onChange={e => setNewVersionLabel(e.target.value)}
              disabled={uploadingVersion}
            />
            <textarea
              className={styles.modalTextarea}
              placeholder='Version notes (optional, e.g. "New vocal comp and tighter bridge")'
              aria-label="Version notes"
              value={newVersionNotes}
              onChange={e => setNewVersionNotes(e.target.value)}
              rows={3}
              disabled={uploadingVersion}
            />
            <p id="upload-version-dialog-help" className={styles.uploadHelp}>Maximum file size: 50 MB.</p>
            {uploadingVersion && (
              <div>
                <div className={styles.progressWrap}>
                  <div
                    className={styles.progressBar}
                    style={{ width: `${versionUploadProgress}%` }}
                    role="progressbar"
                    aria-label="Version upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={versionUploadProgress}
                  />
                </div>
                <span className={styles.progressLabel}>{versionUploadProgress}% uploaded to song-files...</span>
              </div>
            )}
            {versionUploadError && <div className={styles.errorMsg} role="alert">{versionUploadError}</div>}
            <div className={styles.modalActions}>
              <button type="button" className={styles.cancelBtn} onClick={closeUploadVersionDialog} disabled={uploadingVersion}>
                Cancel
              </button>
              <button type="button" className={styles.postBtn} onClick={uploadNewVersion} disabled={!pendingVersionFile || uploadingVersion}>
                {uploadingVersion ? 'Uploading…' : 'Upload version'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version picker modal */}
      {showVersionModal && (
        <div className={styles.modalOverlay} onClick={closeVersionPickerDialog}>
          <div
            ref={versionPickerDialogRef}
            className={styles.versionModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="version-picker-dialog-title"
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
          >
            <div className={styles.versionModalHeader}>
              <h3 id="version-picker-dialog-title" className={styles.versionModalTitle}>Choose version</h3>
              <div className={styles.versionModalHeaderActions}>
                {canDeleteVersions && versions.length > 1 && (
                  <button
                    type="button"
                    className={`${styles.versionModalEdit} ${versionEditMode ? styles.versionModalEditActive : ''}`}
                    onClick={() => {
                      setVersionEditMode(mode => !mode);
                      setConfirmDeleteVersionId(null);
                      setVersionDeleteError(null);
                    }}
                    aria-pressed={versionEditMode}
                    aria-label={versionEditMode ? 'Finish editing versions' : 'Edit versions'}
                    disabled={Boolean(deletingVersionId)}
                  >
                    {versionEditMode ? 'Done' : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                    )}
                  </button>
                )}
                <button type="button" className={styles.versionModalClose} onClick={closeVersionPickerDialog} aria-label="Close version picker">✕</button>
              </div>
            </div>
            {versionEditMode && (
              <p className={styles.versionModalHint}>Choose ✕ to delete a version.</p>
            )}
            {versionDeleteError && (
              <p className={styles.versionModalError} role="alert">{versionDeleteError}</p>
            )}
            <div className={styles.versionModalList}>
              {versions.map(v => {
                const label = v.display_name || getVersionDisplayLabel(v);
                if (confirmDeleteVersionId === v.id) {
                  const threadCount = v.comment_thread_count ?? 0;
                  const deleting = deletingVersionId === v.id;
                  return (
                    <div key={v.id} className={styles.versionDeleteConfirm} role="group" aria-label={`Delete ${label}`}>
                      <p className={styles.versionDeleteQuestion}>
                        Are you sure you want to delete {label === `v${v.version_number}` ? label : `v${v.version_number} “${label}”`}?
                      </p>
                      <p className={styles.versionDeleteDetail}>
                        {threadCount > 0
                          ? `Its ${threadCount} comment ${threadCount === 1 ? 'thread' : 'threads'} will be deleted too. `
                          : ''}
                        This can’t be undone.
                      </p>
                      <div className={styles.versionDeleteActions}>
                        <button
                          type="button"
                          className={styles.versionDeleteCancel}
                          onClick={() => setConfirmDeleteVersionId(null)}
                          disabled={deleting}
                          autoFocus
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className={styles.versionDeleteConfirmBtn}
                          onClick={() => void deleteVersion(v)}
                          disabled={deleting}
                        >
                          {deleting ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={v.id} className={styles.versionModalRow}>
                    <button
                      type="button"
                      className={`${styles.versionModalItem} ${v.id === versionId ? styles.versionModalItemActive : ''}`}
                      onClick={() => {
                        if (v.id === versionId) {
                          closeVersionPickerDialog();
                          return;
                        }
                        closeVersionPickerDialog();
                        navigateFromReview(`/songs/${songId}/versions/${v.id}`);
                      }}
                      aria-current={v.id === versionId ? 'true' : undefined}
                      disabled={Boolean(deletingVersionId)}
                    >
                      <span className={styles.versionModalLabel}>{label}</span>
                      <span className={styles.versionModalMeta}>
                        {v.created_by} · v{v.version_number}
                      </span>
                      {v.id === versionId && (
                        <span className={styles.versionModalTick}>✓</span>
                      )}
                    </button>
                    {versionEditMode && (
                      <button
                        type="button"
                        className={styles.versionModalDelete}
                        onClick={() => {
                          setVersionDeleteError(null);
                          setConfirmDeleteVersionId(v.id);
                        }}
                        aria-label={`Delete ${label}`}
                        disabled={Boolean(deletingVersionId)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <input
        ref={versionFileInputRef}
        type="file"
        accept={AUDIO_UPLOAD_ACCEPT}
        style={{ display: 'none' }}
        onChange={e => {
          handleVersionFilePicked(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Mobile-only bottom nav — hidden on desktop via CSS */}
      <nav ref={mobileBottomNavRef} className={styles.mobileBottomNav}>
        <button
          className={styles.mobileNavSongsBtn}
          onClick={() => navigateFromReview('/dashboard')}
        >
          ← Songs
        </button>
        <div className={styles.mobileNavRight}>
          {shareButton}
          <div style={{ position: 'relative' }}>
            <button
              className={styles.mobileNavIconBtn}
              aria-label="Switch workspace"
              aria-expanded={showMobileWorkspaceSwitcher}
              ref={mobileWorkspaceButtonRef}
              onClick={() => setShowMobileWorkspaceSwitcher(v => !v)}
            >
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="6" height="6" rx="1"/>
                <rect x="10" y="2" width="6" height="6" rx="1"/>
                <rect x="2" y="10" width="6" height="6" rx="1"/>
                <rect x="10" y="10" width="6" height="6" rx="1"/>
              </svg>
            </button>
            {showMobileWorkspaceSwitcher && workspaceNameForNav && (
              <div className={styles.mobileWorkspaceSwitcherOverlay}>
                <WorkspaceSwitcher
                  userLabel={identity}
                  workspaceName={workspaceNameForNav}
                  workspaceImageUrl={null}
                  membershipRole={membershipRoleForNav}
                  variant="mobile"
                  forceOpen={true}
                  onForceClose={closeMobileWorkspaceSwitcher}
                />
              </div>
            )}
          </div>
          <button
            className={styles.mobileNavIconBtn}
            aria-label="Log out"
            onClick={async () => {
              const supabase = createClient();
              try { await supabase.auth.signOut(); } catch { /* ignore */ }
              clearAuth();
              clearIdentity();
              window.location.assign('/');
            }}
          >
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 3H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h4"/>
              <polyline points="12,6 16,9 12,12"/>
              <line x1="16" y1="9" x2="6" y2="9"/>
            </svg>
          </button>
          <AccountMenu
            label={identity || 'Account'}
            avatarUrl={avatarUrl}
            placement="above"
            avatarClassName={styles.mobileNavAvatar}
            onNavigate={navigateFromReview}
            subtitle={[
              workspaceNameForNav,
              membershipRoleForNav ? `${membershipRoleForNav[0].toUpperCase()}${membershipRoleForNav.slice(1)}` : null,
            ].filter(Boolean).join(' · ')}
          />
        </div>
      </nav>

      <UpgradeModal
        isOpen={showStorageLimit}
        type="storage"
        onClose={() => setShowStorageLimit(false)}
      />
    </div>
  );
}

export default function VersionPage() {
  return (
    <Suspense fallback={null}>
      <VersionPageInner />
    </Suspense>
  );
}
