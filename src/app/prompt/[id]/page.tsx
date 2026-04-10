import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getCategoryBySlug } from '@/lib/categories';
import { Metadata } from 'next';
import { PromptActions } from './PromptActions';
import { PromptImageViewer } from '@/components/PromptImageViewer';
import { getVkVideoEmbedFields } from '@/lib/vkVideo';

async function fetchPrompt(id: string) {
  const apiBase = process.env.BACKEND_URL || 'http://magikbook-api:8000';

  try {
    const res = await fetch(`${apiBase}/api/prompts/${id}`, {
      cache: 'no-store',
      next: { revalidate: 0 },
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error('Failed to fetch prompt via API:', err);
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
  const rawResult = item.result_image_url || item.resultImageUrl;
  const trimmedPreview = previewUrl?.trim() ? String(previewUrl).trim() : '';
  const trimmedResult = rawResult?.trim() ? String(rawResult).trim() : '';
  const effectiveVisual = trimmedPreview || trimmedResult || undefined;
  const mediaType = item.media_type || 'image';
  const vkEmbed = getVkVideoEmbedFields(item);
  const showMainImage =
    mediaType !== 'text' ||
    !!trimmedPreview ||
    !!trimmedResult ||
    mediaType === 'text';

  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <Link href="/feed" className="text-sm text-primary hover:text-primary/80">← Назад в ленту</Link>
        <article className="max-w-3xl mt-4 rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-6 overflow-visible flex flex-col items-center text-center">
          {category && (
            <div className="w-full flex justify-center mb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-sm">
                <span>{category.emoji}</span>
                <span>{category.title}</span>
              </div>
            </div>
          )}
          <h1 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4 w-full">{title}</h1>
          {showMainImage && (
            <div className="w-full">
              <PromptImageViewer
                previewUrl={effectiveVisual}
                mediaType={mediaType}
                alt={title}
                priority
                vkVideoOwnerId={vkEmbed.ownerId}
                vkVideoId={vkEmbed.videoId}
                vkVideoHash={vkEmbed.hash}
              />
            </div>
          )}
          <pre className="p-4 rounded-xl bg-[#0d0118] border-l-4 border-primary text-[#f3e8ff]/90 whitespace-pre-wrap w-full text-left mt-4">
            {promptText}
          </pre>

          {/* Пример результата: картинку не дублируем, если она уже в блоке выше как единственное превью */}
          {(item.result_example || (item.result_image_url && trimmedPreview)) && (
            <div className="mt-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 w-full text-left">
              <h2 className="text-sm font-bold text-green-400 mb-3 flex items-center gap-2">
                <span>✨</span> Пример результата
              </h2>
              {item.result_image_url && trimmedPreview ? (
                <PromptImageViewer
                  directSrc={item.result_image_url}
                  alt={`Результат: ${title}`}
                  className="rounded-lg mb-3"
                />
              ) : null}
              {item.result_example && (
                <p className="text-sm text-green-200/80 whitespace-pre-wrap">{item.result_example}</p>
              )}
            </div>
          )}

          {/* Партнёрские ссылки */}
          {item.affiliate_links && Object.keys(item.affiliate_links).length > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-[#b87333]/10 border border-[#b87333]/30 w-full text-left">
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

