'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FeedCard } from '@/components/FeedCard';
import { BannerSlot } from '@/components/BannerSlot';
import { imageOnlyCategories, popularImageSlugs } from '@/lib/categories';
import { getImageUrl } from '@/lib/images';
import { FeedItem } from '@/types';
import Link from 'next/link';
import { BookDashed, Sparkles, X, ChevronDown } from 'lucide-react';

type FilterTab = 'trending' | 'new' | 'best';
type MediaFilter = 'all' | 'image' | 'video';

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>('trending');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);


  const popularCategories = imageOnlyCategories.filter((cat) => popularImageSlugs.includes(cat.slug));

  const fetchFeed = async (pageNum: number, isNewFilter: boolean = false) => {
    if (isNewFilter) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const queryParams = new URLSearchParams();
      queryParams.append('filter', activeTab);
      queryParams.append('page', pageNum.toString());
      queryParams.append('page_size', '20');

      if (mediaFilter !== 'all') queryParams.append('media_type', mediaFilter);
      if (selectedCategory) queryParams.append('category', selectedCategory);

      const res = await fetch(`/api/feed?${queryParams.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch');

      const data = await res.json();
      const mappedItems: FeedItem[] = data.prompts.map((p: any) => ({
        id: p.id,
        title: p.title,
        mediaType: p.media_type,
        previewUrl: getImageUrl(p.preview_url),
        categories: [p.category],
        promptText: p.prompt_text,
        targetModels: p.targetModels || [],
        likes: p.likes_count || 0,
        copies: p.copies || 0,
        remixes: p.remixes || 0,
        createdAt: p.createdAt || new Date().toISOString(),
        isTrending: p.isTrending || false,
        isNew: p.isNew || false
      }));

      if (isNewFilter) {
        setFeedItems(mappedItems);
      } else {
        setFeedItems(prev => [...prev, ...mappedItems]);
      }

      setHasMore(data.has_more);
      setTotalCount(data.total_count);
      setPage(pageNum);
    } catch (err) {
      console.error('API Error:', err);
      setError('Не удалось загрузить ленту. Попробуйте обновить страницу.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchFeed(1, true);
  }, [activeTab, mediaFilter, selectedCategory]);

  const handleLoadMore = () => {
    if (hasMore && !loadingMore && !loading) {
      fetchFeed(page + 1);
    }
  };


  return (
    <div className="min-h-screen bg-[#0d0118]">
      <Header />

      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-cinzel font-bold text-[#f3e8ff] mb-2">
            Лента заклинаний
          </h1>
          <p className="text-lg text-muted-foreground font-crimson">
            {totalCount} промптов готовы вдохновить тебя
          </p>
        </motion.div>

        {/* Filter bar */}
        <div className="sticky top-16 md:top-18 z-40 -mx-4 px-4 py-4 bg-[#0d0118]/95 backdrop-blur-xl border-b border-border/30 mb-8">
          {/* Main tabs */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveTab('trending')}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${activeTab === 'trending'
                ? 'bg-primary text-white'
                : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              🔥 В тренде
            </button>
            <button
              onClick={() => setActiveTab('new')}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${activeTab === 'new'
                ? 'bg-primary text-white'
                : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              🆕 Новые
            </button>
            <button
              onClick={() => setActiveTab('best')}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${activeTab === 'best'
                ? 'bg-primary text-white'
                : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              ⭐ Лучшие
            </button>
          </div>

          {/* Category chips */}
          <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all whitespace-nowrap ${!selectedCategory
                ? 'bg-[#b87333] text-white'
                : 'bg-[#1a0533] border border-primary/30 text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              Все
            </button>
            {popularCategories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-1.5 rounded-full text-sm transition-all whitespace-nowrap ${selectedCategory === cat.slug
                  ? 'bg-[#b87333] text-white'
                  : 'bg-[#1a0533] border border-primary/30 text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                  }`}
              >
                {cat.emoji} {cat.title}
              </button>
            ))}
            <Link
              href="/categories"
              className="px-4 py-1.5 rounded-full text-sm bg-[#1a0533] border border-primary/30 text-primary hover:bg-primary/10 transition-all whitespace-nowrap"
            >
              + Все категории
            </Link>
          </div>

          {/* Media type filters */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMediaFilter('all')}
              className={`px-4 py-1.5 rounded-full text-sm transition-all ${mediaFilter === 'all'
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              Все
            </button>
            <button
              onClick={() => setMediaFilter('image')}
              className={`px-4 py-1.5 rounded-full text-sm transition-all ${mediaFilter === 'image'
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              🖼 Фото
            </button>
            <button
              onClick={() => setMediaFilter('video')}
              className={`px-4 py-1.5 rounded-full text-sm transition-all ${mediaFilter === 'video'
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff]'
                }`}
            >
              🎬 Видео
            </button>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-[#1a0533]/50 overflow-hidden animate-pulse">
                <div className="aspect-[4/5] bg-[#2d0a52]/40" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-[#2d0a52]/40 rounded w-3/4" />
                  <div className="h-3 bg-[#2d0a52]/30 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="text-center py-20 bg-[#1a0533]/40 rounded-2xl border border-red-500/20 max-w-xl mx-auto my-8">
            <div className="text-4xl mb-4 animate-bounce">🌩️</div>
            <h3 className="text-2xl font-cinzel text-red-400 mb-2">Магия дала сбой</h3>
            <p className="text-lg text-[#f3e8ff]/70 mb-6">{error}</p>
            <button
              onClick={() => fetchFeed(1, true)}
              className="px-8 py-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold border border-red-500/30 transition-all"
            >
              Попробовать снова
            </button>
          </div>
        )}

        {/* Masonry grid */}
        {!loading && !error && feedItems.length > 0 && (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 md:gap-6 space-y-4 md:space-y-6">
            {feedItems.map((item, index) => (
              <div key={item.id} className="break-inside-avoid">
                <FeedCard item={item} />
                {/* Banner after 12th item */}
                {index === 11 && (
                  <div className="my-6">
                    <BannerSlot id="banner-feed-mid" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Load more button */}
        {hasMore && !loading && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mt-10 flex justify-center"
          >
            {loadingMore ? (
              <div className="flex items-center gap-3 text-primary font-bold py-6">
                <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                <span>Загружаем магию...</span>
              </div>
            ) : (
              <button
                onClick={handleLoadMore}
                className="px-8 py-3 rounded-xl bg-[#1a0533] hover:bg-[#2d0a52] border border-primary/40 text-[#f3e8ff] font-bold transition-all flex items-center gap-2"
              >
                <ChevronDown size={18} />
                Загрузить еще...
              </button>
            )}
          </motion.div>
        )}

        {/* Empty state */}
        {!loading && !error && feedItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full" />
              <div className="relative w-32 h-32 bg-[#1a0533] border border-primary/30 rounded-full flex items-center justify-center shadow-2xl shadow-primary/20">
                <BookDashed size={48} className="text-primary/70" />
                <Sparkles size={24} className="text-[#b87333] absolute -top-2 -right-2 animate-pulse" />
              </div>
            </div>

            <h3 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">Лента пуста</h3>
            <p className="text-lg text-[#f3e8ff]/70 mb-8 max-w-md">
              Мы не нашли заклинаний по вашим критериям. Попробуйте изменить фильтры или станьте первым, кто добавит магию!
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => {
                  setActiveTab('trending');
                  setMediaFilter('all');
                  setSelectedCategory(null);
                }}
                className="px-6 py-3 rounded-lg border border-primary/40 bg-[#1a0533] hover:bg-[#2d0a52] text-[#f3e8ff] font-bold flex items-center justify-center gap-2 transition-all"
              >
                <X size={18} />
                Сбросить фильтры
              </button>
              <Link href="/submit" className="px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all">
                <Sparkles size={18} />
                Создать заклинание
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
