import { MetadataRoute } from 'next';

const API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://magikbook.ru';

  // Статические страницы
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/feed`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 },
    { url: `${baseUrl}/categories`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/generate`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/submit`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
  ];

  // Динамические промпты
  let promptPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE}/api/prompts/feed?page_size=100`, {
      next: { revalidate: 3600 }, // Обновлять раз в час
    });
    if (res.ok) {
      const data = await res.json();
      promptPages = (data.prompts || []).map((p: { id: string; createdAt?: string }) => ({
        url: `${baseUrl}/prompt/${p.id}`,
        lastModified: p.createdAt ? new Date(p.createdAt) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
    }
  } catch (err) {
    console.error('Sitemap: failed to fetch prompts', err);
  }

  return [...staticPages, ...promptPages];
}
