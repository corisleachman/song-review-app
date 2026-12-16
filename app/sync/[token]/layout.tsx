import type { Metadata } from 'next';

// Sync packs are private: never indexed, never followed, and the token never
// leaks through a Referer header.
export const metadata: Metadata = {
  title: 'Sync pack · The Song Room',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: 'no-referrer',
};

export default function SyncLayout({ children }: { children: React.ReactNode }) {
  return children;
}
