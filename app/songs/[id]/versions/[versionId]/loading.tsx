import VersionPageSkeleton from './VersionPageSkeleton';

// Opening a song shows the song page's own layout straight away, instead of
// the full-screen logo animation in app/loading.tsx.
export default function Loading() {
  return <VersionPageSkeleton />;
}
