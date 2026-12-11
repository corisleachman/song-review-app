'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getIdentity } from '@/lib/auth';
import { AIFF_UPLOAD_UNAVAILABLE_MESSAGE, AUDIO_UPLOAD_ACCEPT, validateAudioUploadMetadata } from '@/lib/audioUploadPolicy.mjs';
import { uploadAudioToSignedUrl } from '@/lib/signedAudioUpload.mjs';
import { createClient } from '@/lib/supabase';
import UpgradeModal from '@/components/UpgradeModal';
import { PlanLimitError, getPlanLimitType, isPlanLimitError } from '@/lib/planEventsClient';
import styles from '../song.module.css';

const supabase = createClient();

function getUploadErrorMessage(value: unknown, fallback: string) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'message' in value && typeof value.message === 'string') {
    return value.message;
  }

  return fallback;
}

function getMissingAudioMessage() {
  return 'This version was created, but its audio file was not found in storage. Please upload the version again.';
}

function validateAudioFile(file: File) {
  const validation = validateAudioUploadMetadata({
    fileName: file.name,
    fileSize: file.size,
    contentType: file.type,
  });

  if (validation.ok) return null;
  if (validation.reason === 'aiff_unavailable') return AIFF_UPLOAD_UNAVAILABLE_MESSAGE;
  if (validation.reason === 'invalid_size') return 'That audio file is empty.';
  if (validation.reason === 'too_large') return 'Choose an audio file no larger than 50 MB.';
  return 'Choose an MP3, WAV, M4A, AAC, FLAC, or OGG audio file.';
}

async function finalizeUploadedVersion(versionId: string) {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) await new Promise(resolve => window.setTimeout(resolve, 450));

    let response: Response;
    try {
      response = await fetch(`/api/versions/${versionId}/finalize`, { method: 'POST' });
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Could not finish the upload.');
      continue;
    }

    const payload = await response.json().catch(() => null);
    if (response.ok) return;

    const limitType = getPlanLimitType(payload);
    if (limitType) throw new PlanLimitError(limitType);

    const responseError = new Error(getUploadErrorMessage(payload?.error, 'Could not finish the upload.'));
    if (response.status < 500 && response.status !== 409) {
      throw responseError;
    }
    lastError = responseError;
  }

  throw lastError ?? new Error('Could not finish the upload.');
}

async function verifyUploadedVersion(versionId: string) {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt > 0) {
      await new Promise(resolve => window.setTimeout(resolve, 450));
    }

    try {
      const response = await fetch(`/api/versions/${versionId}`, { cache: 'no-store' });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getUploadErrorMessage(payload?.error, `Version verification failed with status ${response.status}`));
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

export default function UploadVersionPage() {
  const router = useRouter();
  const params = useParams();
  const songId = params.id as string;

  const [songTitle, setSongTitle] = useState('');
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [showStorageLimit, setShowStorageLimit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;

    void fetch('/api/auth/bootstrap', { cache: 'no-store' })
      .then(response => {
        if (response.ok) {
          return supabase.from('songs').select('title').eq('id', songId).single();
        }

        const legacyIdentity = getIdentity();
        if (legacyIdentity) {
          return supabase.from('songs').select('title').eq('id', songId).single();
        }

        router.push(`/login?redirectTo=${encodeURIComponent(`/songs/${songId}/upload`)}`);
        return null;
      })
      .catch(() => {
        const legacyIdentity = getIdentity();
        if (legacyIdentity) {
          return supabase.from('songs').select('title').eq('id', songId).single();
        }

        router.push(`/login?redirectTo=${encodeURIComponent(`/songs/${songId}/upload`)}`);
        return null;
      })
      .then(result => {
        if (mounted && result?.data) setSongTitle(result.data.title);
      });

    return () => {
      mounted = false;
    };
  }, [router, songId]);

  // NOTE: no redirect if versions exist — this page is always for uploading a NEW version

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (!f) return;
    const validationError = validateAudioFile(f);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }
    setError('');
    setFile(f);
  }

  async function handleUpload() {
    if (!file) return;
    let createdVersionId: string | null = null;
    setUploading(true);
    setProgress(0);
    setError('');

    try {
      const res = await fetch('/api/versions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songId,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          label: label.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        const limitType = getPlanLimitType(e);
        if (limitType) throw new PlanLimitError(limitType);
        throw new Error(getUploadErrorMessage(e.error, `HTTP ${res.status}`));
      }
      const { versionId, uploadUrl, uploadContentType } = await res.json();
      createdVersionId = versionId;

      if (!uploadContentType) throw new Error('Could not determine the audio file type.');

      await uploadAudioToSignedUrl({
        file,
        uploadUrl,
        contentType: uploadContentType,
        onProgress: (loaded, total) => setProgress(Math.round((loaded / total) * 100)),
      });

      await finalizeUploadedVersion(versionId);
      await verifyUploadedVersion(versionId);

      router.push(`/songs/${songId}/versions/${versionId}`);
    } catch (e: any) {
      if (createdVersionId) {
        await fetch(`/api/versions/${createdVersionId}/finalize`, { method: 'DELETE' }).catch(() => null);
      }
      if (isPlanLimitError(e)) setShowStorageLimit(true);
      setError(e.message || 'Upload failed. Please try again.');
      setUploading(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={() => router.back()}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back
        </button>
        {songTitle && <span className={styles.songTitle}>{songTitle}</span>}
      </header>

      <div className={styles.body}>
        <div className={styles.uploadCard}>
          <div className={styles.uploadTitle}>Upload new version</div>
          <div className={styles.uploadSub}>Drop your audio file to add a new version</div>

          <div
            className={`${styles.dropZone} ${dragging ? styles.dropZoneActive : ''} ${file ? styles.dropZoneHasFile : ''}`}
            role={!file ? 'button' : undefined}
            tabIndex={!file ? 0 : -1}
            aria-label={!file ? 'Choose an audio file to upload' : undefined}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current?.click()}
            onKeyDown={event => {
              if (!file && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            {file ? (
              <div className={styles.fileInfo}>
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M8 11l2.5 2.5 4-4" stroke="#1d9e75" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="11" cy="11" r="8.5" stroke="#1d9e75" strokeWidth="1.4"/>
                </svg>
                <span className={styles.fileName}>{file.name}</span>
                <span className={styles.fileSize}>{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                <button
                  type="button"
                  aria-label="Remove selected audio file"
                  className={styles.removeFile}
                  onClick={e => { e.stopPropagation(); setFile(null); setProgress(0); }}
                >✕</button>
              </div>
            ) : (
              <>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <path d="M16 22V10M11 15l5-5 5 5M8 24h16" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className={styles.dropText}>Drop audio file here</span>
                <span className={styles.dropOr}>or click to browse</span>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={AUDIO_UPLOAD_ACCEPT}
            style={{ display: 'none' }}
            onChange={e => {
              const f = e.target.files?.[0];
              if (!f) return;
              const validationError = validateAudioFile(f);
              if (validationError) {
                setError(validationError);
                setFile(null);
                e.target.value = '';
                return;
              }
              setError('');
              setFile(f);
            }}
          />

          <input
            className={styles.labelInput}
            aria-label="Version label"
            placeholder='Version label (optional, e.g. "Rough mix")'
            value={label}
            onChange={e => setLabel(e.target.value)}
            disabled={uploading}
          />

          <textarea
            className={styles.notesInput}
            aria-label="Version notes"
            placeholder='What changed in this version? (optional)'
            value={notes}
            onChange={e => setNotes(e.target.value)}
            disabled={uploading}
            rows={4}
          />

          {uploading && (
            <div>
              <div className={styles.progressWrap}>
                <div className={styles.progressBar} style={{ width: `${progress}%` }} />
              </div>
              <span className={styles.progressLabel}>{progress}%</span>
            </div>
          )}

          {error && <div className={styles.errorMsg} role="alert">{error}</div>}

          <button
            type="button"
            className={styles.uploadBtn}
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? `Uploading… ${progress}%` : 'Upload version'}
          </button>
        </div>
      </div>
      <UpgradeModal
        isOpen={showStorageLimit}
        type="storage"
        onClose={() => setShowStorageLimit(false)}
      />
    </div>
  );
}
