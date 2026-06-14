import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TextPromptCard } from '@/components/TextPromptCard';
import { BannerSlot } from '@/components/BannerSlot';
import { HeroSection } from '@/components/HeroSection';
import { BattleArena } from '@/components/BattleArena';
import { DailyPromptMagic } from '@/components/DailyPromptMagic';
import { MasonryImageGrid } from '@/components/MasonryImageGrid';
import { HomeSeoJsonLd } from '@/components/SeoJsonLd';
import { popularTextSlugs, getCategoryBySlug, textOnlyCategories, popularImageSlugs } from '@/lib/categories';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

/** Без долгого кэша страницы: счётчики и блоки должны подтягивать актуальные данные с API. */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'MagikBook — примеры промптов для нейросети, фото и генерации изображений',
  description:
    'Библиотека промптов: примеры для ИИ, промпт для генерации изображения, few-shot промпты и промпт-инжиниринг. Примеры промптов для фото, картинок и нейросети — копируй и используй.',
  alternates: {
    canonical: 'https://magikbook.ru',
  },
  openGraph: {
    title: 'MagikBook — примеры промптов для нейросети и генерации картинок',
    description:
      'Примеры промптов для фото и ИИ, библиотека промптов и готовые формулировки для Midjourney, ChatGPT и других моделей.',
    url: 'https://magikbook.ru',
    siteName: 'MagikBook',
    locale: 'ru_RU',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MagikBook — примеры промптов для нейросети и генерации картинок',
    description:
      'Библиотека промптов: примеры для фото, few-shot и промпт-инжиниринг.',
  },
};

// Data fetching helper (Server side)
async function getHomepageData() {
  const baseUrl = process.env.BACKEND_URL || 'http://magikbook-api:8000';
  try {
    const res = await fetch(`${baseUrl}/api/prompts/homepage`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch (err) {
    console.error('Failed to fetch homepage data:', err);
    return null;
  }
}

async function getBattlePair() {
  const baseUrl = process.env.BACKEND_URL || 'http://magikbook-api:8000';
  try {
    const res = await fetch(`${baseUrl}/api/battle/pair`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return data.prompts || [];
  } catch {
    return [];
  }
}

async function getMoreImagesForGrid(limit: number = 25) {
  const baseUrl = process.env.BACKEND_URL || 'http://magikbook-api:8000';
  try {
    const res = await fetch(
      `${baseUrl}/api/prompts/feed?filter=trending&media_type=image&page_size=${limit}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.prompts || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const data = await getHomepageData();
  const battlePair = await getBattlePair();
  const moreImages = await getMoreImagesForGrid(30); // Get 30 images for masonry grid

  const mapToText = (p: any) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    promptText: p.prompt_text,
    targetModels: ['ChatGPT'],
    tone: 'magic',
    likes: p.likes_count,
    copies: p.copies || 0,
    remixes: p.remixes || 0,
    isTrending: p.is_trending ?? true,
    isNew: false
  });

  const mapToMedia = (p: any) => ({
    id: p.id,
    title: p.title,
    preview_url: p.preview_url,
    result_image_url: p.result_image_url ?? p.resultImageUrl,
    category: p.category,
    media_type: p.media_type,
    likes_count: p.likes_count || 0,
    copies: p.copies || 0,
    vkVideoOwnerId: p.vkVideoOwnerId ?? p.vk_video_owner_id ?? null,
    vkVideoId: p.vkVideoId ?? p.vk_video_id ?? null,
    vkVideoHash: p.vkVideoHash ?? p.vk_video_hash ?? null,
    author_username: p.author_username ?? p.authorUsername,
    author_avatar_url: p.author_avatar_url ?? p.authorAvatarUrl,
  });

  const trendingTextPrompts = (data?.trending_text || []).map(mapToText);
  
  // Combine trending images with more images from feed, removing duplicates
  const existingIds = new Set((data?.trending_media || []).map((p: any) => p.id));
  const uniqueMoreImages = moreImages.filter((p: any) => !existingIds.has(p.id));
  const allImages = [...(data?.trending_media || []), ...uniqueMoreImages].map(mapToMedia);
  
  const dailyPrompt = data?.daily_prompt ? mapToText(data.daily_prompt) : null;
  const siteStats = data?.stats || { text_count: 0, image_count: 0 };

  const popularTextCategories = textOnlyCategories.filter((cat) => popularTextSlugs.includes(cat.slug)).slice(0, 8);

  return (
    <div className="min-h-screen bg-background">
      <HomeSeoJsonLd />
      <Header />

      {/* HERO SECTION */}
      <HeroSection
        totalCount={siteStats.total_count}
        textCount={siteStats.text_count}
        imageCount={siteStats.image_count}
      />

      {/* BATTLE */}
      <section
        id="categories"
        className="relative py-12 md:py-20 overflow-hidden bg-gradient-to-b from-background via-primary/10 to-card/50"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_0%,rgba(139,92,246,0.22),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_80%_80%,rgba(184,115,51,0.12),transparent)]" />
        <div className="container mx-auto px-4 relative z-[1]">
          <div className="text-center mb-8 md:mb-10">
            <h2 className="text-2xl md:text-4xl font-cinzel font-bold text-foreground mb-2 drop-shadow-[0_0_24px_rgba(167,139,246,0.35)]">
              Битва визуализаций
            </h2>
            <p className="text-foreground/65 text-sm md:text-base">Какая генерация эпичнее?</p>
          </div>

          <BattleArena initialPair={battlePair} />
        </div>
      </section>

      {/* IMAGE FEED - MASONRY GRID */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-foreground">
              Картинки и видео
            </h2>
            <Link href="/feed" className="text-primary hover:text-primary/80 text-sm flex items-center gap-1">
              Вся лента <ArrowRight size={16} />
            </Link>
          </div>

          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {popularImageSlugs.slice(0, 6).map((slug) => {
              const cat = getCategoryBySlug(slug);
              return cat ? (
                <Link key={slug} href={`/category/${slug}`}>
                  <div className="px-4 py-2 rounded-full bg-card border border-copper/30 hover:border-copper/60 transition-all whitespace-nowrap text-sm">
                    {cat.emoji} {cat.title}
                  </div>
                </Link>
              ) : null;
            })}
          </div>

          <MasonryImageGrid items={allImages} />
        </div>
      </section>

      {/* TEXT CATEGORIES - MOVED BELOW IMAGES */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-background to-card/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-foreground">
              Текстовые промпты
            </h2>
            <Link href="/categories" className="text-primary hover:text-primary/80 text-sm flex items-center gap-1">
              Все категории <ArrowRight size={16} />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 md:gap-3 mb-8">
            {popularTextCategories.map((cat) => (
              <Link key={cat.slug} href={`/category/${cat.slug}`}>
                <div className="px-4 py-2 rounded-full bg-card border border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-all cursor-pointer">
                  <span className="text-sm md:text-base">
                    {cat.emoji} {cat.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingTextPrompts.map((prompt: any) => (
              <TextPromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
        </div>
      </section>

      {/* TEXT PROMPT OF THE DAY */}
      <section id="how-it-works" className="py-12 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-foreground mb-2">
              Заклинание дня
            </h2>
          </div>

          <DailyPromptMagic prompt={dailyPrompt} />
        </div>
      </section>

      {/* BANNER */}
      <section className="py-6">
        <div className="container mx-auto px-4">
          <BannerSlot id="banner-home-mid" />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-foreground mb-2">
              Ритуал
            </h2>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
            {[
              {
                num: '1',
                icon: '🔍',
                title: 'Найди промпт',
                desc: 'Выбери категорию или листай ленту — найди промпт для своей ситуации',
              },
              {
                num: '2',
                icon: '✨',
                title: 'Раскрой заклинание',
                desc: 'Нажми «Раскрыть промпт» — скопируй и вставь в ChatGPT, Claude или Midjourney',
              },
              {
                num: '3',
                icon: '🔀',
                title: 'Адаптируй под себя',
                desc: 'Замени переменные {в скобках} на свои данные — промпт готов!',
              },
              {
                num: '4',
                icon: '📖',
                title: 'Сохрани в Гримуар',
                desc: 'Лучшие промпты сохраняй в личную книгу — доступ из любого места',
              },
            ].map((step, index) => (
              <div
                key={step.num}
                className="p-5 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/30"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl font-cinzel font-bold text-primary">
                    {step.num}
                  </div>
                  <div>
                    <div className="text-2xl mb-2">{step.icon}</div>
                    <h3 className="text-lg font-cinzel font-bold text-foreground mb-1">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/feed">
              <button className="px-8 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold transition-all">
                Начать
              </button>
            </Link>
          </div>
        </div>
      </section>

      <section
        className="py-12 md:py-16 bg-background border-t border-primary/15"
        aria-labelledby="seo-prompt-library-heading"
      >
        <div className="container mx-auto px-4 max-w-3xl">
          <h2
            id="seo-prompt-library-heading"
            className="text-xl md:text-2xl font-cinzel font-bold text-foreground mb-4 text-center"
          >
            Библиотека промптов и примеры для нейросети
          </h2>
          <p className="text-foreground/75 text-sm md:text-base leading-relaxed text-center">
            MagikBook — библиотека промптов с примерами для нейросети и ИИ: примеры промптов для фото, генерации
            изображений и картинок, промпт-инжиниринг и few-shot формулировки. Ищешь пример промпта для создания фото или
            фотографии — открой ленту и категории, копируй готовый промпт для ИИ (Midjourney, ChatGPT и др.) и подстраивай
            под задачу.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}

