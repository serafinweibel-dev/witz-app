import type { MetadataRoute } from 'next';
import { getActiveJokes, getCategoriesWithCounts } from '@/lib/server-data';
import { SITE_URL, jokePath } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/witze`, changeFrequency: 'daily', priority: 0.9 },
  ];

  try {
    const [categories, jokes] = await Promise.all([getCategoriesWithCounts(), getActiveJokes()]);
    categories.forEach((c) => {
      entries.push({
        url: `${SITE_URL}/witze/${c.urlSlug}`,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    });
    jokes.forEach((j) => {
      entries.push({
        url: `${SITE_URL}${jokePath(j.id)}`,
        lastModified: j.created_at ? new Date(j.created_at) : undefined,
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    });
  } catch (e) {
    console.error('Sitemap unvollstaendig:', e);
  }

  return entries;
}
