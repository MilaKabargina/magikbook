import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { TextPromptCard } from '@/components/TextPromptCard';
import { BannerSlot } from '@/components/BannerSlot';
import { HeroActions } from '@/components/HeroActions';
import { BattleArena } from '@/components/BattleArena';
import { DailyPromptMagic } from '@/components/DailyPromptMagic';
import { MasonryImageGrid } from '@/components/MasonryImageGrid';
import { popularTextSlugs, getCategoryBySlug, textOnlyCategories, popularImageSlugs } from '@/lib/categories';
import { getImageUrl } from '@/lib/images';
import { ArrowRight, MessageSquare, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';

// Data fetching helper (Server side)
async function getHomepageData() {
  const baseUrl = process.env.BACKEND_URL || 'http://magikbook-api:8000';
  try {
    const res = await fetch(`${baseUrl}/api/prompts/homepage`, {
      next: { revalidate: 60 } // Revalidate every minute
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
      { next: { revalidate: 60 } }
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
    category: p.category,
    media_type: p.media_type,
    likes_count: p.likes_count || 0,
    copies: p.copies || 0,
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
    <div className="min-h-screen bg-[#0d0118]">
      <Header />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden stars-bg">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-screen"
          style={{ backgroundImage: "url('/magik-book-bg.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0118]/60 via-[#0d0118]/80 to-[#0d0118] z-0" />

        <div className="absolute inset-0 opacity-30 z-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/30 rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#b87333]/20 rounded-full blur-[100px]" />
        </div>

        <div className="relative container mx-auto px-4 py-16 md:py-24 z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-cinzel text-4xl md:text-6xl lg:text-7xl font-bold text-[#f3e8ff] leading-tight mb-6">
              <span className="block">Магическая книга промптов</span>
              <span className="block text-gradient-gold">на все случаи жизни</span>
            </h1>

            <p className="text-lg md:text-xl text-[#f3e8ff]/80 mb-8 max-w-2xl mx-auto font-crimson">
              Отмазки, пикап, резюме, договоры, картинки и видео — промпты для любой ситуации!
            </p>

            <HeroActions />

            {/* Stats */}
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground flex-wrap">
              {siteStats.total_count > 0 && (
                <span className="flex items-center gap-2">
                  <span className="text-primary font-bold">{siteStats.total_count.toLocaleString('ru-RU')}+</span>
                  <span>всего промптов</span>
                </span>
              )}
              <span className="flex items-center gap-2">
                <MessageSquare size={16} className="text-primary" />
                <span>{siteStats.text_count > 0 ? siteStats.text_count.toLocaleString('ru-RU') : '2 500+'} текстовых</span>
              </span>
              <span className="flex items-center gap-2">
                <ImageIcon size={16} className="text-[#b87333]" />
                <span>{siteStats.image_count > 0 ? siteStats.image_count.toLocaleString('ru-RU') : '1 300+'} картинок</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* BATTLE */}
      <section id="categories" className="py-12 md:py-16 bg-gradient-to-b from-[#0d0118] to-[#1a0533]/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-[#f3e8ff] mb-2">
              Битва визуализаций
            </h2>
            <p className="text-muted-foreground">Какая генерация эпичнее?</p>
          </div>

          <BattleArena initialPair={battlePair} />
        </div>
      </section>

      {/* IMAGE FEED - MASONRY GRID */}
      <section className="py-12 md:py-16 bg-[#0d0118]">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-[#f3e8ff]">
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
                  <div className="px-4 py-2 rounded-full bg-[#1a0533] border border-[#b87333]/30 hover:border-[#b87333]/60 transition-all whitespace-nowrap text-sm">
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
      <section className="py-12 md:py-16 bg-gradient-to-b from-[#0d0118] to-[#1a0533]/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-[#f3e8ff]">
              Текстовые промпты
            </h2>
            <Link href="/categories" className="text-primary hover:text-primary/80 text-sm flex items-center gap-1">
              Все категории <ArrowRight size={16} />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 md:gap-3 mb-8">
            {popularTextCategories.map((cat) => (
              <Link key={cat.slug} href={`/category/${cat.slug}`}>
                <div className="px-4 py-2 rounded-full bg-[#1a0533] border border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-all cursor-pointer">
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
      <section id="how-it-works" className="py-12 md:py-16 bg-[#0d0118]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-[#f3e8ff] mb-2">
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
      <section className="py-12 md:py-16 bg-[#0d0118]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-cinzel font-bold text-[#f3e8ff] mb-2">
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
                className="p-5 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/30"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xl font-cinzel font-bold text-primary">
                    {step.num}
                  </div>
                  <div>
                    <div className="text-2xl mb-2">{step.icon}</div>
                    <h3 className="text-lg font-cinzel font-bold text-[#f3e8ff] mb-1">{step.title}</h3>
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

      <Footer />
    </div>
  );
}

