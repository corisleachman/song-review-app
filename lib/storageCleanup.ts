import { safeErrorDetails } from '@/lib/safeErrorDetails';
import { supabaseServer } from '@/lib/supabaseServer';

const STORAGE_DELETE_BATCH_SIZE = 100;

// Turn a stored file reference (bare path, bucket-prefixed path or legacy
// public URL) into the object path inside `bucket`.
export function normalizeStorageObjectPath(value: string | null | undefined, bucket: string) {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) return null;

  const marker = `/storage/v1/object/public/${bucket}/`;
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const pathname = new URL(trimmed).pathname;
      const markerIndex = pathname.indexOf(marker);
      if (markerIndex < 0) return null;
      return decodeURIComponent(pathname.slice(markerIndex + marker.length)) || null;
    }
  } catch {
    return null;
  }

  const bucketPrefix = `${bucket}/`;
  return trimmed.startsWith(bucketPrefix) ? trimmed.slice(bucketPrefix.length) : trimmed;
}

// Remove objects after their rows are gone. Returns true when any batch
// failed, so the caller can report that cleanup is still pending.
export async function removeStorageObjects(bucket: string, paths: string[]) {
  let cleanupPending = false;

  for (let index = 0; index < paths.length; index += STORAGE_DELETE_BATCH_SIZE) {
    const batch = paths.slice(index, index + STORAGE_DELETE_BATCH_SIZE);
    const { error } = await supabaseServer.storage.from(bucket).remove(batch);
    if (error) {
      cleanupPending = true;
      console.warn(`[storage cleanup] ${bucket} cleanup will need retry:`, safeErrorDetails(error));
    }
  }

  return cleanupPending;
}
