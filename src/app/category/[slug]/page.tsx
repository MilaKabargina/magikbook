import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FeedCard } from '@/components/FeedCard';
import { TextPromptCard } from '@/components/TextPromptCard';
import { getCategoryBySlug } from '@/lib/categories';
import { headers } from 'next/headers';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: 'Категория не найдена — MagikBook' };
  }
  return {
    title: `${category.emoji} ${category.title} — промпты MagikBook`,
    description: category.description || `AI-промпты в категории «${category.title}» для ChatGPT и Midjourney.`,
    openGraph: {
      title: `${category.title} — MagikBook`,
      description: category.description || `AI-промпты в категории «${category.title}».`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const baseUrl = process.env.BACKEND_URL || 'http://magikbook-api:8000';

  let items: any[] = [];
  try {
    const res = await fetch(`${baseUrl}/api/prompts/feed?category=${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      items = data.prompts || [];
    }
  } catch (err) {
    console.error('API Error:', err);
  }

  // Format the data to match frontend structures
  const mappedTextItems = items
    .filter((p: any) => p.media_type === 'text')
    .map((p: any) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      promptText: p.prompt_text,
      targetModels: p.targetModels || [],
      tone: p.tone,
      likes: p.likes_count,
      copies: p.copies,
      isTrending: p.isTrending,
      isNew: p.isNew
    }));

  const mappedImageItems = items
    .filter((p: any) => p.media_type !== 'text')
    .map((p: any) => {
      const rawVkOwner = p.vkVideoOwnerId ?? p.vk_video_owner_id;
      const rawVkId = p.vkVideoId ?? p.vk_video_id;
      return {
        id: String(p.id),
        title: p.title,
        prompt_text: String(p.prompt_text ?? ''),
        preview_url: p.preview_url != null ? String(p.preview_url) : undefined,
        result_image_url:
          p.result_image_url != null
            ? String(p.result_image_url)
            : p.resultImageUrl != null
              ? String(p.resultImageUrl)
              : undefined,
        media_type: p.media_type === 'video' ? 'video' : 'image',
        category: String(p.category ?? ''),
        categories: p.category ? [String(p.category)] : [],
        targetModels: Array.isArray(p.targetModels) ? p.targetModels : [],
        copies: Number(p.copies) || 0,
        remixes: Number(p.remixes) || 0,
        likes_count: Number(p.likes_count) || 0,
        isTrending: Boolean(p.isTrending),
        isNew: Boolean(p.isNew),
        createdAt: p.createdAt != null ? String(p.createdAt) : undefined,
        vkVideoOwnerId:
          rawVkOwner != null && rawVkOwner !== '' ? Number(rawVkOwner) : null,
        vkVideoId: rawVkId != null && rawVkId !== '' ? Number(rawVkId) : null,
        vkVideoHash:
          p.vkVideoHash != null
            ? String(p.vkVideoHash)
            : p.vk_video_hash != null
              ? String(p.vk_video_hash)
              : null,
      };
    });

  const hasItems = mappedTextItems.length > 0 || mappedImageItems.length > 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="mb-6">
          <Link href="/categories" className="text-sm text-primary hover:text-primary/80">
            ← Все категории
          </Link>
        </div>

        <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-foreground mb-3">
          {category.emoji} {category.title}
        </h1>
        <p className="text-foreground/70 mb-8">
          {category.description || 'Подборка рабочих промптов и генераций по выбранной теме.'}
        </p>

        {category.isB2B && (
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-blue-200 mb-2">💼 Устали копировать промпты вручную?</h3>
              <p className="text-blue-100/80">
                Разработаем AI-бота, который автоматизирует рутину под ваши бизнес-задачи. Kamorka Studio.
              </p>
            </div>
            <a href="https://kamorka.online" target="_blank" rel="noopener noreferrer" className="whitespace-nowrap px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-500/20">
              Обсудить проект
            </a>
          </div>
        )}

        {!hasItems && (
          <div className="rounded-2xl border border-primary/30 bg-card/60 p-6 text-foreground/80 mb-8">
            В этой категории пока нет карточек. Создай свой вариант и добавь его в ленту.
            <div className="mt-4">
              <Link href="/my-prompt" className="px-4 py-2 rounded-lg bg-primary text-white font-bold">
                Сгенерировать свой
              </Link>
            </div>
          </div>
        )}

        {mappedTextItems.length > 0 && (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-4">Текстовые промпты</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
              {mappedTextItems.map((item: any) => (
                <TextPromptCard key={item.id} prompt={item} />
              ))}
            </div>
          </>
        )}

        {mappedImageItems.length > 0 && (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-4">Картинки и видео</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mappedImageItems.map((item: any) => (
                <FeedCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
