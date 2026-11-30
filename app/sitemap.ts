import type { MetadataRoute } from 'next';
import seoTopics from '../seo/topics.json';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.song-room.live';

type SitemapPage = {
  path: string;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
  priority: number;
  lastModified?: Date;
};

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticPages: SitemapPage[] = [
    { path: '/', changeFrequency: 'weekly' as const, priority: 1 },
    { path: '/trust', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/blog', changeFrequency: 'weekly' as const, priority: 0.6 },
    { path: '/privacy', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly' as const, priority: 0.3 },
  ];

  // Every article the SEO generator has published, so new guides reach the
  // sitemap without a manual edit.
  const blogPosts: SitemapPage[] = (seoTopics.topics as Array<{ status?: string; slug?: string; publishedAt?: string }>)
    .filter(topic => topic.status === 'published' && typeof topic.slug === 'string' && /^[a-z0-9-]+$/.test(topic.slug))
    .map(topic => ({
      path: `/blog/${topic.slug}.html`,
      changeFrequency: 'monthly',
      priority: 0.5,
      lastModified: topic.publishedAt ? new Date(`${topic.publishedAt}T00:00:00Z`) : undefined,
    }));

  return [...staticPages, ...blogPosts].map((page) => ({
    url: `${BASE_URL}${page.path}`,
    lastModified: page.lastModified ?? now,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
