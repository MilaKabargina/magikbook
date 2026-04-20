import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PortfolioPageClient } from '@/components/portfolio/PortfolioPageClient';
import type { PortfolioApiResponse } from '@/types';

async function fetchPortfolio(username: string): Promise<PortfolioApiResponse | null> {
  const baseUrl = process.env.BACKEND_URL || 'http://magikbook-api:8000';
  try {
    const decodedName = decodeURIComponent(username);
    const res = await fetch(
      `${baseUrl}/api/users/${encodeURIComponent(decodedName)}/portfolio`,
      { cache: 'no-store' },
    );
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as PortfolioApiResponse;
  } catch {
    return null;
  }
}

function absUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://magikbook.ru';
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base.replace(/\/$/, '')}${path}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = await fetchPortfolio(username);
  if (!data) {
    return { title: 'Профиль не найден — MagikBook' };
  }
  const title = `${data.user.username} — портфолио на MagikBook`;
  const description = `Визуальные промпты автора ${data.user.username}: ${data.prompts.length} работ.`;
  const ogImage = data.user.avatar_url ? absUrl(data.user.avatar_url) : undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function UserPortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const data = await fetchPortfolio(username);
  if (!data) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PortfolioPageClient data={data} />
      <Footer />
    </div>
  );
}
