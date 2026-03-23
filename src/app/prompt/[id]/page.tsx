import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getCategoryBySlug } from '@/lib/categories';
import { headers } from 'next/headers';
import { Metadata } from 'next';
import Image from 'next/image';
import { PromptActions } from './PromptActions';
import { getImageUrl } from '@/lib/images';

async function fetchPrompt(id: string) {
  // Используем INTERNAL_API_URL для SSR запросов (server-to-server)
  // Fallback на NEXT_PUBLIC_API_URL, затем на локальный адрес
  const apiBase =
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    `http://127.0.0.1:${process.env.PORT || 3000}`;

  try {
    const res = await fetch(`${apiBase}/api/prompts/${id}`, {
      cache: 'no-store',
      next: { revalidate: 0 },
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error('Failed to fetch prompt via API, trying internal route:', err);
    // Fallback: попробовать через internal Next.js route
    try {
      const fallbackBase = `http://127.0.0.1:${process.env.PORT || 3000}`;
      const res2 = await fetch(`${fallbackBase}/api/prompts/${id}`, { cache: 'no-store' });
      if (res2.ok) return await res2.json();
    } catch {}
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await fetchPrompt(id);
  if (!item) {
    return { title: 'Промпт не найден — MagikBook' };
  }
  const promptText: string = item.prompt_text || item.promptText || '';
  // Приоритет изображения: result_image_url > preview_url
  const ogImage = item.result_image_url || item.preview_url;

  return {
    title: `${item.title} — MagikBook`,
    description: promptText.substring(0, 160),
    openGraph: {
      title: item.title,
      description: promptText.substring(0, 160),
      url: `https://magikbook.ru/prompt/${id}`,
      siteName: 'MagikBook',
      locale: 'ru_RU',
      type: 'article',
      images: ogImage
        ? [
            {
              url: ogImage,
              width: 1200,
              height: 630,
              alt: item.title,
            },
          ]
        : [
            {
              url: 'https://magikbook.ru/og-default.png',
              width: 1200,
              height: 630,
            },
          ],
    },
    twitter: {
      card: 'summary_large_image',
      title: item.title,
      description: promptText.substring(0, 160),
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function PromptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await fetchPrompt(id);

  if (!item) {
    return (
      <div className="min-h-screen bg-[#0d0118] flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12">
          <h1 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">Промпт не найден</h1>
          <p className="text-[#f3e8ff]/70 mb-6">Этот материал был удален или ссылка устарела.</p>
          <div className="flex gap-3">
            <Link href="/feed" className="px-4 py-2 rounded-lg bg-primary text-white font-bold">В ленту</Link>
            <Link href="/categories" className="px-4 py-2 rounded-lg border border-primary/40 text-[#f3e8ff]">В категории</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const categorySlug = item.category || (item.categories ? item.categories[0] : null);
  const category = getCategoryBySlug(categorySlug);
  const title = item.title;
  const promptText = item.prompt_text || item.promptText;
  const previewUrl = item.preview_url || item.previewUrl;

  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <Link href="/feed" className="text-sm text-primary hover:text-primary/80">← Назад в ленту</Link>
        <article className="max-w-3xl mt-4 rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-6">
          {category && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-sm mb-3">
              <span>{category.emoji}</span>
              <span>{category.title}</span>
            </div>
          )}
          <h1 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">{title}</h1>
          {previewUrl && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-4 max-h-[420px]">
              <Image
                src={getImageUrl(previewUrl)}
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 800px"
                priority
              />
            </div>
          )}
          <pre className="p-4 rounded-xl bg-[#0d0118] border-l-4 border-primary text-[#f3e8ff]/90 whitespace-pre-wrap">
            {promptText}
          </pre>

          {/* Пример результата */}
          {(item.result_image_url || item.result_example) && (
            <div className="mt-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
              <h2 className="text-sm font-bold text-green-400 mb-3 flex items-center gap-2">
                <span>✨</span> Пример результата
              </h2>
              {item.result_image_url && (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-3">
                  <Image
                    src={item.result_image_url}
                    alt={`Результат: ${title}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 800px"
                  />
                </div>
              )}
              {item.result_example && (
                <p className="text-sm text-green-200/80 whitespace-pre-wrap">{item.result_example}</p>
              )}
            </div>
          )}

          {/* Партнёрские ссылки */}
          {item.affiliate_links && Object.keys(item.affiliate_links).length > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-[#b87333]/10 border border-[#b87333]/30">
              <p className="text-sm font-bold text-[#b87333] mb-3">Попробуй промпт в нейросети:</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(item.affiliate_links as Record<string, string>).map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-[#b87333]/20 text-[#b87333] text-sm font-bold hover:bg-[#b87333]/30 transition-colors flex items-center gap-2"
                  >
                    <span>→</span>
                    <span className="capitalize">{name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <PromptActions promptId={id} promptText={promptText} promptTitle={title} targetModels={item.targetModels || []} />
        </article>
      </main>
      <Footer />
    </div>
  );
}

