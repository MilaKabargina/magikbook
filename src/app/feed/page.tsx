'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FeedCard } from '@/components/FeedCard';
import { BannerSlot } from '@/components/BannerSlot';
import { getCategoryBySlug, popularFeedRubricSlugs } from '@/lib/categories';
import type { Category, FeedItem } from '@/types';
import Link from 'next/link';
import { BookDashed, Sparkles, X, ChevronDown, Flame, Clock, Star } from 'lucide-react';

type FilterTab = 'trending' | 'new' | 'best';
type MediaFilter = 'all' | 'image' | 'video';

// Colorful tab configs
const tabConfig = {
  trending: {
    icon: Flame,
    gradient: 'from-orange-500 via-red-500 to-pink-500',
    label: 'В тренде',
  },
  new: {
    icon: Clock,
    gradient: 'from-cyan-400 via-blue-500 to-purple-600',
    label: 'Новые',
  },
  best: {
    icon: Star,
    gradient: 'from-amber-400 via-orange-500 to-yellow-500',
    label: 'Лучшие',
  },
};

export default function FeedPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>('trending');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);


  const feedRubricCategories: Category[] = popularFeedRubricSlugs
    .map((slug) => getCategoryBySlug(slug))
    .filter((c): c is Category => c != null);

  function mapApiPromptToFeedItem(p: Record<string, unknown>): FeedItem {
    const previewUrl = p.preview_url != null ? String(p.preview_url) : undefined;
    const resultImage =
      p.result_image_url != null
        ? String(p.result_image_url)
        : p.resultImageUrl != null
          ? String(p.resultImageUrl)
          : undefined;
    const rawVkOwner = p.vkVideoOwnerId ?? p.vk_video_owner_id;
    const rawVkId = p.vkVideoId ?? p.vk_video_id;
    const vkOwner =
      rawVkOwner != null && rawVkOwner !== ''
        ? Number(rawVkOwner)
        : null;
    const vkVid =
      rawVkId != null && rawVkId !== '' ? Number(rawVkId) : null;
    const vkHash =
      p.vkVideoHash != null
        ? String(p.vkVideoHash)
        : p.vk_video_hash != null
          ? String(p.vk_video_hash)
          : undefined;
    const rawMediaType = p.media_type ?? p.mediaType;
    const mediaTypeNorm =
      rawMediaType === 'video'
        ? 'video'
        : rawMediaType === 'text'
          ? 'text'
          : 'image';

    const authorUser =
      p.author_username != null
        ? String(p.author_username)
        : p.authorUsername != null
          ? String(p.authorUsername)
          : undefined;
    const authorAvatar =
      p.author_avatar_url != null
        ? String(p.author_avatar_url)
        : p.authorAvatarUrl != null
          ? String(p.authorAvatarUrl)
          : undefined;

    return {
      id: String(p.id),
      title: String(p.title ?? ''),
      prompt_text: String(p.prompt_text ?? ''),
      preview_url: previewUrl,
      result_image_url: resultImage,
      media_type: mediaTypeNorm,
      category: String(p.category ?? ''),
      categories: p.category ? [String(p.category)] : [],
      targetModels: Array.isArray(p.targetModels) ? (p.targetModels as string[]) : [],
      copies: Number(p.copies) || 0,
      remixes: Number(p.remixes) || 0,
      isTrending: Boolean(p.isTrending),
      isNew: Boolean(p.isNew),
      likes_count: Number(p.likes_count) || 0,
      createdAt: p.createdAt != null ? String(p.createdAt) : undefined,
      author_id: p.author_id != null ? String(p.author_id) : undefined,
      author_username: authorUser,
      author_avatar_url: authorAvatar,
      elo_rating: p.elo_rating != null ? Number(p.elo_rating) : undefined,
      vkVideoOwnerId: vkOwner != null && !Number.isNaN(vkOwner) ? vkOwner : null,
      vkVideoId: vkVid != null && !Number.isNaN(vkVid) ? vkVid : null,
      vkVideoHash: vkHash ?? null,
    };
  }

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
      for (const slug of selectedCategories) {
        queryParams.append('category', slug);
      }

      const res = await fetch(`/api/feed?${queryParams.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch');

      const data = await res.json();
      const mappedItems: FeedItem[] = data.prompts.map((p: Record<string, unknown>) =>
        mapApiPromptToFeedItem(p),
      );

      // Shuffle items for random order
      const shuffledItems = mappedItems.sort(() => Math.random() - 0.5);

      if (isNewFilter) {
        setFeedItems(shuffledItems);
      } else {
        setFeedItems(prev => [...prev, ...shuffledItems]);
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
  }, [activeTab, mediaFilter, selectedCategories]);

  const handleLoadMore = () => {
    if (hasMore && !loadingMore && !loading) {
      fetchFeed(page + 1);
    }
  };


  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Title with gradient */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="inline-block px-4 py-1 leading-tight text-4xl md:text-6xl font-cinzel font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent mb-3">
            Лента заклинаний
          </h1>
          <p className="text-lg text-foreground/60 font-crimson">
            {totalCount.toLocaleString('ru-RU')} промптов готовы вдохновить тебя
          </p>
        </motion.div>

        {/* Filter bar with glass effect */}
        <div className="sticky top-16 md:top-20 z-40 -mx-4 px-4 py-5 bg-background/80 backdrop-blur-xl border-y border-border/50 dark:border-white/5 mb-10">
          {/* Main tabs with colorful gradients */}
          <div className="flex items-center gap-3 mb-5 overflow-x-auto pb-2">
            {(Object.keys(tabConfig) as FilterTab[]).map((tab) => {
              const config = tabConfig[tab];
              const Icon = config.icon;
              const isActive = activeTab === tab;

              return (
                <motion.button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative px-6 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap overflow-hidden ${
                    isActive
                      ? 'text-white shadow-lg shadow-pink-500/20'
                      : 'bg-card/80 text-foreground/60 hover:text-foreground border border-border/70 dark:border-white/10'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className={`absolute inset-0 bg-gradient-to-r ${config.gradient}`}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    <Icon size={16} className={isActive ? 'text-white' : ''} />
                    {config.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Category chips with glass effect */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
            <motion.button
              onClick={() => {
                setSelectedCategories([]);
                setMediaFilter('all');
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-1.5 rounded-full text-sm transition-all whitespace-nowrap ${
                selectedCategories.length === 0
                  ? 'bg-gradient-to-r from-copper to-amber-500 text-white shadow-lg'
                  : 'bg-card/80 border border-border/70 dark:border-white/10 text-foreground/70 hover:text-foreground hover:border-primary/40 dark:hover:border-white/20'
              }`}
            >
              Все
            </motion.button>
            {feedRubricCategories.map((cat) => {
              const active = selectedCategories.includes(cat.slug);
              return (
                <motion.button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setSelectedCategories((prev) =>
                      prev.includes(cat.slug)
                        ? prev.filter((s) => s !== cat.slug)
                        : [...prev, cat.slug],
                    );
                    setMediaFilter('image');
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-4 py-1.5 rounded-full text-sm transition-all whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-card/80 border border-border/70 dark:border-white/10 text-foreground/70 hover:text-foreground hover:border-primary/40 dark:hover:border-white/20'
                  }`}
                >
                  {cat.emoji} {cat.title}
                </motion.button>
              );
            })}
            <Link
              href="/categories"
              className="px-4 py-1.5 rounded-full text-sm bg-card/80 border border-primary/30 text-primary hover:bg-primary/10 transition-all whitespace-nowrap"
            >
              + Все категории
            </Link>
          </div>

          {/* Media type filters */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap sm:gap-2">
            <div className="flex items-center gap-2">
              {(['all', 'image', 'video'] as MediaFilter[]).map((type) => (
                <motion.button
                  key={type}
                  type="button"
                  onClick={() => setMediaFilter(type)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                    mediaFilter === type
                      ? 'bg-gradient-to-r from-primary/20 to-purple-500/20 text-foreground dark:text-white border border-primary/40 shadow-lg shadow-primary/10'
                      : 'bg-card/80 text-foreground/50 hover:text-foreground border border-border/50 dark:border-white/5'
                  }`}
                >
                  {type === 'all' && '🎨 Все'}
                  {type === 'image' && '🖼 Фото'}
                  {type === 'video' && '🎬 Видео'}
                </motion.button>
              ))}
            </div>
            {mediaFilter !== 'all' && (
              <p className="text-xs text-foreground/45 max-w-xl">
                При фильтре «Фото» или «Видео» текстовые промпты скрыты — это нормально.
              </p>
            )}
          </div>
        </div>

        {/* Loading skeleton - 4-5 column grid */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-card/50 overflow-hidden animate-pulse">
                <div className="aspect-square bg-gradient-to-br from-secondary/40 to-card/40" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="text-center py-20 bg-gradient-to-br from-red-900/20 to-red-800/10 rounded-3xl border border-red-500/20 max-w-xl mx-auto my-8">
            <div className="text-5xl mb-4 animate-bounce">🌩️</div>
            <h3 className="text-2xl font-cinzel text-red-400 mb-2">Магия дала сбой</h3>
            <p className="text-lg text-foreground/70 mb-6">{error}</p>
            <button
              onClick={() => fetchFeed(1, true)}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-red-500/30 to-red-600/30 hover:from-red-500/40 hover:to-red-600/40 text-red-300 font-bold border border-red-500/30 transition-all shadow-lg shadow-red-500/10"
            >
              Попробовать снова
            </button>
          </div>
        )}

        {/* Wide grid - 2-5 columns, uniform square cards */}
        {!loading && !error && feedItems.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {feedItems.map((item, index) => (
              <div key={item.id}>
                <FeedCard item={item} compact />
                {/* Banner after 15th item */}
                {index === 14 && (
                  <div className="col-span-full my-4">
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
            className="text-center mt-12 flex justify-center"
          >
            {loadingMore ? (
              <div className="flex items-center gap-3 text-primary font-bold py-6">
                <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                <span>Загружаем магию...</span>
              </div>
            ) : (
              <motion.button
                onClick={handleLoadMore}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-card to-secondary hover:from-secondary hover:to-primary/30 border border-primary/40 text-foreground font-bold transition-all flex items-center gap-2 shadow-lg shadow-purple-500/10"
              >
                <ChevronDown size={18} className="animate-bounce" />
                Загрузить еще...
              </motion.button>
            )}
          </motion.div>
        )}

        {/* Empty state */}
        {!loading && !error && feedItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-pink-500/30 blur-[60px] rounded-full" />
              <div className="relative w-32 h-32 bg-gradient-to-br from-card to-secondary border border-primary/30 rounded-full flex items-center justify-center shadow-2xl shadow-purple-500/20">
                <BookDashed size={48} className="text-primary/70" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-2 -right-2"
                >
                  <Sparkles size={24} className="text-copper" />
                </motion.div>
              </div>
            </div>

            <h3 className="text-3xl font-cinzel font-bold text-foreground mb-4">Лента пуста</h3>
            <p className="text-lg text-foreground/70 mb-8 max-w-md">
              Мы не нашли заклинаний по вашим критериям. Попробуйте изменить фильтры или станьте первым!
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                onClick={() => {
                  setActiveTab('trending');
                  setMediaFilter('all');
                  setSelectedCategories([]);
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 rounded-xl border border-primary/40 bg-card hover:bg-secondary text-foreground font-bold flex items-center justify-center gap-2 transition-all"
              >
                <X size={18} />
                Сбросить фильтры
              </motion.button>
              <Link href="/submit" className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/30 transition-all">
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
