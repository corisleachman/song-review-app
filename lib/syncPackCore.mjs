// Pure helpers for sync packs (no I/O), shared by the API routes and tests.

export const SYNC_SLOTS = Object.freeze(['mix', 'full_wav', 'instrumental_wav']);
export const SYNC_EVENTS = Object.freeze(['view', 'play', 'download']);
export const SYNC_LINK_LIMIT = 50;
export const SYNC_LINK_LABEL_MAX = 80;
export const SYNC_TOKEN_PATTERN = /^[A-Za-z0-9_-]{22}$/;
// One event of a kind per link and file is counted per window, so a refresh
// or a replay doesn't inflate the numbers (or grow the table without bound).
export const SYNC_EVENT_DEDUPE_MINUTES = 10;
export const SYNC_DETAILS_MAX_BYTES = 18000;

// Pasted links may only point at well-known file hosts. Song Room redirects to
// them, so an open list would let any link on song-room.live go anywhere.
export const SYNC_LINK_HOSTS = Object.freeze([
  'dropbox.com',
  'dropboxusercontent.com',
  'drive.google.com',
  'docs.google.com',
  'wetransfer.com',
  'we.tl',
  'box.com',
  'onedrive.live.com',
  '1drv.ms',
  'sharepoint.com',
  'icloud.com',
  'disco.ac',
]);

const TEXT_FIELDS = Object.freeze({
  artist: 120,
  key: 40,
  genre: 80,
  mood: 160,
  vocals: 40,
  isrc: 20,
  release: 80,
  publishing: 200,
  master: 200,
  lyrics: 8000,
  note: 1000,
});

export const SYNC_WRITER_LIMIT = 12;

function cleanText(value, max) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  // Keep line breaks (lyrics), drop other control characters.
  const cleaned = value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim();
  return cleaned.length > max ? null : cleaned;
}

export function isSyncSlot(value) {
  return typeof value === 'string' && SYNC_SLOTS.includes(value);
}

export function isSyncEvent(value) {
  return typeof value === 'string' && SYNC_EVENTS.includes(value);
}

export function isSyncToken(value) {
  return typeof value === 'string' && SYNC_TOKEN_PATTERN.test(value);
}

// Returns the normalised https URL, '' for an empty value, or null when the
// link is not allowed.
export function normalizeSyncFileUrl(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length > 2048) return null;
  let url;
  try { url = new URL(trimmed); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  const allowed = SYNC_LINK_HOSTS.some(base => host === base || host.endsWith(`.${base}`));
  return allowed ? url.toString() : null;
}

export function normalizeSyncLabel(value) {
  if (typeof value !== 'string') return null;
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length > SYNC_LINK_LABEL_MAX) return null;
  return cleaned;
}

export function normalizeSyncEmail(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length > 254 || !/^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[^\s@<>()"',;:]+$/.test(trimmed)) return null;
  return trimmed;
}

// Validates the owner's track details. Returns { ok: true, details } or
// { ok: false, error } with a message fit to show the owner.
export function normalizeSyncDetails(input) {
  if (input === undefined || input === null) return { ok: true, details: {} };
  if (typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'Track details are invalid.' };
  const details = {};
  for (const [field, max] of Object.entries(TEXT_FIELDS)) {
    const value = cleanText(input[field], max);
    if (value === null) return { ok: false, error: `${field[0].toUpperCase()}${field.slice(1)} is too long.` };
    if (value) details[field] = value;
  }

  if (input.bpm !== undefined && input.bpm !== null && input.bpm !== '') {
    const bpm = typeof input.bpm === 'number' ? input.bpm : Number(String(input.bpm).trim());
    if (!Number.isFinite(bpm) || bpm < 20 || bpm > 400) return { ok: false, error: 'BPM must be between 20 and 400.' };
    details.bpm = Math.round(bpm * 10) / 10;
  }

  if (input.explicit !== undefined && input.explicit !== null) {
    if (typeof input.explicit !== 'boolean') return { ok: false, error: 'Explicit must be yes or no.' };
    details.explicit = input.explicit;
  }
  if (input.oneStop !== undefined && input.oneStop !== null) {
    if (typeof input.oneStop !== 'boolean') return { ok: false, error: 'One-stop must be yes or no.' };
    details.oneStop = input.oneStop;
  }

  if (input.writers !== undefined && input.writers !== null) {
    if (!Array.isArray(input.writers) || input.writers.length > SYNC_WRITER_LIMIT) {
      return { ok: false, error: `Add up to ${SYNC_WRITER_LIMIT} writers.` };
    }
    const writers = [];
    for (const raw of input.writers) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'A writer row is invalid.' };
      const name = cleanText(raw.name, 120);
      const pro = cleanText(raw.pro, 40);
      const ipi = cleanText(raw.ipi, 20);
      if (name === null || pro === null || ipi === null) return { ok: false, error: 'A writer row is too long.' };
      let share = null;
      if (raw.share !== undefined && raw.share !== null && raw.share !== '') {
        share = typeof raw.share === 'number' ? raw.share : Number(String(raw.share).trim());
        if (!Number.isFinite(share) || share < 0 || share > 100) return { ok: false, error: 'Each writer share must be between 0 and 100.' };
        share = Math.round(share * 100) / 100;
      }
      if (!name && share === null && !pro && !ipi) continue;
      if (!name) return { ok: false, error: 'Each writer needs a name.' };
      writers.push({ name, share, pro, ipi });
    }
    if (writers.length) {
      const total = writers.reduce((sum, writer) => sum + (writer.share ?? 0), 0);
      if (total > 100.01) {
        return { ok: false, error: `Writer shares add up to ${Math.round(total * 100) / 100}%, which is more than 100%.` };
      }
      if (writers.every(writer => writer.share !== null) && Math.abs(total - 100) > 0.01) {
        return { ok: false, error: `Writer shares add up to ${Math.round(total * 100) / 100}%. They need to add up to 100%.` };
      }
      details.writers = writers;
    }
  }

  // The database caps details at 20,000 bytes (jsonb text adds a little
  // spacing), so long non-Latin lyrics get a clear message instead of a 500.
  if (new TextEncoder().encode(JSON.stringify(details)).length > SYNC_DETAILS_MAX_BYTES) {
    return { ok: false, error: 'The track details are too long. Shorten the lyrics and try again.' };
  }
  return { ok: true, details };
}

export function syncDownloadFileName(title, label, extension) {
  const base = [title?.trim() || 'Song', label].filter(Boolean).join(' - ')
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Song';
  const ext = typeof extension === 'string' && /^[a-z0-9]{1,5}$/i.test(extension) ? extension.toLowerCase() : '';
  return ext ? `${base}.${ext}` : base;
}
