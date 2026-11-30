// A short-lived hand-off of the song the person just clicked, so the song page
// can show its title and artwork while the full version payload loads. Only
// display data goes in here, and it is read back for the same song id only.

const SONG_PREVIEW_KEY = 'song_room_song_preview';
const MAX_AGE_MS = 5 * 60 * 1000;

export type SongPreview = {
  id: string;
  title: string;
  imageUrl: string | null;
};

export function rememberSongPreview(preview: SongPreview) {
  try {
    window.sessionStorage.setItem(
      SONG_PREVIEW_KEY,
      JSON.stringify({ ...preview, savedAt: Date.now() })
    );
  } catch {
    // Storage can be blocked (private mode, quota). The page still loads.
  }
}

export function readSongPreview(songId: string | null | undefined): SongPreview | null {
  if (!songId) return null;
  try {
    const raw = window.sessionStorage.getItem(SONG_PREVIEW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SongPreview> & { savedAt?: number };
    if (parsed.id !== songId || typeof parsed.title !== 'string') return null;
    if (typeof parsed.savedAt !== 'number' || Date.now() - parsed.savedAt > MAX_AGE_MS) return null;
    // Only the app's own signed artwork route, which the dashboard already loaded.
    const imageUrl = typeof parsed.imageUrl === 'string' && parsed.imageUrl.startsWith('/api/media/artwork?')
      ? parsed.imageUrl
      : null;
    return { id: parsed.id, title: parsed.title, imageUrl };
  } catch {
    return null;
  }
}
