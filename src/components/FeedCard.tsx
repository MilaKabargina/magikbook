'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import type { FeedItem } from '@/types';
import { Heart, Copy, Video as VideoIcon, Maximize2, Sparkles } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/categories';
import { getSessionToken } from '@/lib/session';
import { getFeedPreviewUrl, getImageUrl, isFeedBrainPlaceholder, isVideoFeedPlaceholder } from '@/lib/images';
import { buildVkVideoWatchUrl, getVkVideoEmbedFields } from '@/lib/vkVideo';
import Link from 'next/link';
import { SyntxModal } from '@/components/SyntxModal';
import { Lightbox } from '@/components/Lightbox';
import { FeedMediaPreview } from '@/components/FeedMediaPreview';

interface FeedCardProps {
  item: FeedItem;
  compact?: boolean;
}

// Generate a deterministic color based on category
function getCategoryColor(slug: string): string {
  const colors: Record<string, string> = {
    'art': 'from-pink-500 via-purple-500 to-indigo-500',
    'photo': 'from-cyan-400 via-blue-500 to-purple-600',
    'portrait': 'from-rose-400 via-pink-500 to-purple-600',
    'landscape': 'from-emerald-400 via-teal-500 to-cyan-600',
    'fantasy': 'from-violet-500 via-purple-600 to-fuchsia-500',
    'sci-fi': 'from-cyan-500 via-blue-600 to-indigo-700',
    'cyberpunk': 'from-fuchsia-500 via-pink-600 to-rose-700',
    'anime': 'from-pink-400 via-rose-500 to-red-500',
    'concept': 'from-amber-400 via-orange-500 to-red-500',
    'character': 'from-indigo-400 via-purple-500 to-pink-500',
  };
  return colors[slug] || 'from-purple-500 via-pink-500 to-rose-500';
}

export function FeedCard({ item, compact = false }: FeedCardProps) {
  const [likes, setLikes] = useState(item.likes_count);
  const [liked, setLiked] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [showSyntxModal, setShowSyntxModal] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [imgSrc, setImgSrc] = useState(() =>
    getFeedPreviewUrl(item.preview_url, item.media_type, item.result_image_url, 'feed'),
  );

  useEffect(() => {
    setImgSrc(getFeedPreviewUrl(item.preview_url, item.media_type, item.result_image_url, 'feed'));
  }, [item.preview_url, item.media_type, item.result_image_url]);

  const viewerSrc = useMemo(
    () => getFeedPreviewUrl(item.preview_url, item.media_type, item.result_image_url, 'viewer'),
    [item.preview_url, item.media_type, item.result_image_url],
  );

  const placeholderTile =
    isFeedBrainPlaceholder(imgSrc) ||
    (item.media_type === 'video' && isVideoFeedPlaceholder(imgSrc));
  const vkEmbed = getVkVideoEmbedFields(item);
  const hasVk =
    vkEmbed.ownerId != null &&
    vkEmbed.videoId != null &&
    !Number.isNaN(Number(vkEmbed.ownerId)) &&
    !Number.isNaN(Number(vkEmbed.videoId));
  const categorySlugs = item.categories?.length ? item.categories : [item.category];
  const promptForGenerate = item.prompt_text?.trim() || item.title;

  // Check if already liked on mount
  useEffect(() => {
    const checkLikeStatus = async () => {
      try {
        const res = await fetch(`/api/prompts/${item.id}/like`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'X-Session-Token': getSessionToken(),
          },
        });
        if (res.ok) {
          const data = await res.json();
          setLiked(data.liked);
        }
      } catch (error) {
        // Silently fail - not critical
      }
    };
    checkLikeStatus();
  }, [item.id]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (liked) return;

    // Show animation
    setShowParticles(true);
    setTimeout(() => setShowParticles(false), 1000);

    setLiked(true);
    setLikes((prev) => prev + 1);

    try {
      const res = await fetch(`/api/prompts/${item.id}/like`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Session-Token': getSessionToken(),
        },
      });

      if (!res.ok) {
        throw new Error('Failed to like');
      }

      // Server returns updated likes_count
      const data = await res.json();
      if (data.likes_count !== undefined) {
        setLikes(data.likes_count);
      }
    } catch (error) {
      console.error('Failed to like prompt:', error);
      setLiked(false);
      setLikes((prev) => Math.max(prev - 1, 0));
    }
  };

  const categoryTags = categorySlugs
    .slice(0, compact ? 1 : 3)
    .map((slug) => getCategoryBySlug(slug))
    .filter(Boolean);

  const openPartnerCreateModal = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(promptForGenerate);
    } catch {
      /* ignore */
    }
    setShowSyntxModal(true);
  };
  const mainCategory = categoryTags[0];
  const gradientClass = mainCategory ? getCategoryColor(mainCategory.slug) : 'from-purple-500 via-pink-500 to-rose-500';

  const authorChip = item.author_username ? (
    <Link
      href={`/u/${item.author_username}`}
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground max-w-[140px]"
    >
      {item.author_avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getImageUrl(item.author_avatar_url)}
          alt={`Аватар ${item.author_username}`}
          className="w-4 h-4 rounded-full object-cover border border-border/40 shrink-0"
        />
      ) : null}
      <span className="truncate">{item.author_username}</span>
    </Link>
  ) : null;

  if (compact) {
    // Compact version for grid layout
    return (
      <>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3 }}
        whileHover={{ y: -4, scale: 1.02 }}
        className="group relative rounded-xl overflow-hidden cursor-pointer bg-card block shadow-lg shadow-black/20 card-shadow-light"
      >
        {/* Animated border gradient */}
        <div className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-0 group-hover:opacity-30 transition-opacity duration-300`} />

        <Link href={`/prompt/${item.id}`} className="block">
          {/* Square Image */}
          <div className="relative aspect-square overflow-hidden">
            <FeedMediaPreview
              variant="fill"
              presentation="feed"
              src={imgSrc}
              mediaType={item.media_type}
              alt={item.title}
              mediaClassName={`${
                placeholderTile ? 'object-cover w-full h-full min-h-0' : 'object-cover'
              } transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.15]`}
              sizes="(max-width: 768px) 50vw, 25vw"
              videoLoop
              vkVideoOwnerId={vkEmbed.ownerId}
              vkVideoId={vkEmbed.videoId}
              vkVideoHash={vkEmbed.hash}
            />

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              className="absolute top-2 right-2 z-20 p-1.5 rounded-lg bg-black/55 text-white border border-white/20 hover:bg-black/75"
              title="Открыть полностью"
            >
              <Maximize2 size={14} />
            </button>

            {/* Category badge - top left */}
            {mainCategory && (
              <div className="absolute top-2 left-2 z-10">
                <span className="px-2 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs text-white border border-white/20">
                  {mainCategory.emoji}
                </span>
              </div>
            )}

            {/* Видео: бейдж + CTA (постер в сетке, без автоплея) */}
            {item.media_type === 'video' && (
              <div className="absolute bottom-3 left-2 right-2 z-[15] flex items-center justify-between gap-2 pointer-events-none">
                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-600/85 backdrop-blur-sm border border-white/15">
                  <VideoIcon size={10} className="text-white" />
                  <span className="text-[10px] font-bold text-white uppercase">Video</span>
                </div>
                {hasVk ? (
                  <a
                    href={buildVkVideoWatchUrl(Number(vkEmbed.ownerId), Number(vkEmbed.videoId))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="pointer-events-auto inline-flex items-center justify-center rounded-full border border-primary/50 bg-background/90 px-3 py-1.5 text-[11px] font-bold text-foreground shadow-lg shadow-black/40 transition hover:border-primary hover:bg-primary/20"
                  >
                    Открыть в VK
                  </a>
                ) : (
                  <span className="inline-flex items-center justify-center rounded-full border border-white/25 bg-black/55 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm">
                    Смотреть
                  </span>
                )}
              </div>
            )}

            {/* Hover overlay with title */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
              <h3 className="text-white font-bold text-xs line-clamp-2 drop-shadow-lg">
                {item.title}
              </h3>
            </div>
          </div>
        </Link>

          {/* Bottom bar - compact */}
          <div
            className="relative flex flex-wrap items-center justify-between gap-2 px-2 py-1.5 bg-background border-t border-border/40 dark:border-white/5"
            onClick={(e) => e.stopPropagation()}
          >
            {authorChip}
            {/* Like Button */}
            <motion.button
              onClick={handleLike}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center gap-1 transition-colors ${
                liked ? 'text-pink-500' : 'text-foreground/60 hover:text-pink-400'
              }`}
            >
              <div className="relative">
                <Heart
                  size={14}
                  fill={liked ? '#ec4899' : 'none'}
                  strokeWidth={liked ? 0 : 2}
                  className={liked ? 'drop-shadow-[0_0_6px_rgba(236,72,153,0.6)]' : ''}
                />
                {/* Mini particles */}
                <AnimatePresence>
                  {showParticles && (
                    <>
                      {[...Array(4)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                          animate={{
                            scale: [0, 0.8, 0],
                            x: Math.cos((i * Math.PI) / 2) * 15,
                            y: Math.sin((i * Math.PI) / 2) * 15 - 10,
                            opacity: [1, 1, 0],
                          }}
                          transition={{ duration: 0.5 }}
                          className="absolute top-1/2 left-1/2"
                        >
                          <Heart size={6} fill="#ec4899" />
                        </motion.div>
                      ))}
                    </>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-xs font-medium tabular-nums">{likes}</span>
            </motion.button>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-foreground/40 text-xs">
                <Copy size={12} />
                <span className="tabular-nums">{item.copies}</span>
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowSyntxModal(true);
                }}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full
                  bg-gradient-to-r from-copper/20 to-primary/20
                  border border-copper/40 hover:border-copper/70
                  text-copper text-[10px] font-bold transition-all hover:scale-105"
              >
                <span>✨</span>
                <span>СОЗДАТЬ СВОЮ</span>
              </button>
              <motion.button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void openPartnerCreateModal(e);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1 text-foreground/70 hover:text-primary transition-colors"
                title="Создать с ИИ"
              >
                <Sparkles size={14} />
              </motion.button>
            </div>
          </div>
        </motion.div>
      <SyntxModal
        isOpen={showSyntxModal}
        onClose={() => setShowSyntxModal(false)}
        promptText={promptForGenerate}
      />
      <Lightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={viewerSrc}
        alt={item.title}
        mediaType={item.media_type}
        vkVideoOwnerId={vkEmbed.ownerId}
        vkVideoId={vkEmbed.videoId}
        vkVideoHash={vkEmbed.hash}
        overlayClassName="z-[105]"
      />
      </>
    );
  }

  // Full version: image opens lightbox; title/overlay and bottom link go to prompt
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        whileHover={{ y: -6 }}
        className="group relative rounded-2xl overflow-hidden bg-card/50 shadow-2xl shadow-black/30 card-shadow-light"
      >
        <div className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none`} />

        <div className="relative overflow-hidden bg-background">
          <Link
            href={`/prompt/${item.id}`}
            className="relative z-0 block w-full overflow-hidden text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <FeedMediaPreview
              variant="intrinsic"
              presentation="feed"
              src={imgSrc}
              mediaType={item.media_type}
              alt={item.title}
              mediaClassName="w-full h-auto object-contain transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.1] group-hover:brightness-105"
              sizes="(max-width: 768px) 100vw, 900px"
              videoLoop
              vkVideoOwnerId={vkEmbed.ownerId}
              vkVideoId={vkEmbed.videoId}
              vkVideoHash={vkEmbed.hash}
            />
          </Link>

          <div
            className={`absolute inset-0 bg-gradient-to-t ${gradientClass} opacity-0 group-hover:opacity-30 transition-opacity duration-500 mix-blend-overlay pointer-events-none`}
          />

          {item.media_type === 'video' && (
            <div className="absolute bottom-4 left-4 right-4 z-[8] flex items-center justify-between gap-3 pointer-events-none">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 backdrop-blur-sm flex items-center gap-1.5 shadow-lg shadow-purple-500/30"
              >
                <VideoIcon size={14} className="text-white" />
                <span className="text-xs text-white font-bold">VIDEO</span>
              </motion.div>
              {hasVk ? (
                <a
                  href={buildVkVideoWatchUrl(Number(vkEmbed.ownerId), Number(vkEmbed.videoId))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="pointer-events-auto inline-flex items-center justify-center rounded-full border border-primary/50 bg-background/90 px-4 py-2 text-xs font-bold text-foreground shadow-lg transition hover:border-primary hover:bg-primary/20"
                >
                  Открыть в VK
                </a>
              ) : (
                <span className="inline-flex items-center justify-center rounded-full border border-white/25 bg-black/55 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm">
                  Смотреть
                </span>
              )}
            </div>
          )}

          <div className="absolute inset-0 z-[2] flex flex-col justify-end p-4 pointer-events-none">
            <Link
              href={`/prompt/${item.id}`}
              className="pointer-events-auto rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.h3
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                className="text-white font-bold text-lg mb-3 line-clamp-2 drop-shadow-lg hover:text-primary/90 transition-colors"
              >
                {item.title}
              </motion.h3>
            </Link>
            <div className="flex flex-wrap gap-2 mb-1 pointer-events-auto">
              {categoryTags.map((cat, idx) =>
                cat ? (
                  <Link key={cat.slug} href={`/prompt/${item.id}`} onClick={(e) => e.stopPropagation()}>
                    <motion.span
                      initial={{ scale: 0, x: -20 }}
                      whileInView={{ scale: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="inline-flex px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs text-white border border-white/30 shadow-sm hover:bg-white/30"
                    >
                      {cat.emoji} {cat.title}
                    </motion.span>
                  </Link>
                ) : null,
              )}
            </div>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-background/90 backdrop-blur-md border-t border-border/40 dark:border-white/5">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-sm">
            {authorChip}
            <motion.button
              type="button"
              onClick={handleLike}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center gap-1.5 transition-colors ${
                liked ? 'text-pink-500' : 'text-foreground/70 hover:text-pink-400'
              }`}
            >
              <div className="relative">
                <motion.div animate={liked ? { scale: [1, 1.3, 1] } : {}} transition={{ duration: 0.3 }}>
                  <Heart
                    size={18}
                    fill={liked ? '#ec4899' : 'none'}
                    strokeWidth={liked ? 0 : 2}
                    className={liked ? 'drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]' : ''}
                  />
                </motion.div>
                <AnimatePresence>
                  {showParticles && (
                    <>
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                          animate={{
                            scale: [0, 1, 0],
                            x: Math.cos((i * Math.PI) / 3) * 30,
                            y: Math.sin((i * Math.PI) / 3) * 30 - 20,
                            opacity: [1, 1, 0],
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="absolute top-1/2 left-1/2 w-2 h-2"
                        >
                          <Heart size={8} fill="#ec4899" className="text-pink-500" />
                        </motion.div>
                      ))}
                    </>
                  )}
                </AnimatePresence>
              </div>
              <motion.span
                key={likes}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="font-bold tabular-nums"
              >
                {likes}
              </motion.span>
            </motion.button>

            <span className="flex items-center gap-1.5 text-foreground/50">
              <Copy size={16} />
              <span className="tabular-nums">{item.copies}</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowSyntxModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-copper/20 to-primary/20 border border-copper/40 hover:border-copper/70 text-copper hover:text-copper/90 text-xs font-bold transition-all hover:scale-105"
            >
              <span>✨</span>
              <span>СОЗДАТЬ СВОЮ</span>
            </button>

            <motion.button
              type="button"
              onClick={(e) => void openPartnerCreateModal(e)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="flex items-center gap-1.5 text-foreground/70 hover:text-primary transition-colors"
              title="Создать с ИИ"
            >
              <Sparkles size={16} />
              <span className="text-xs hidden sm:inline">Создать</span>
            </motion.button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {item.remixes > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-pink-300 border border-pink-500/30"
              >
                🔀 {item.remixes}
              </motion.span>
            )}
            <Link
              href={`/prompt/${item.id}`}
              className="text-xs font-bold text-primary hover:text-primary/80 whitespace-nowrap border border-primary/40 rounded-full px-3 py-1.5 hover:border-primary/70 transition-colors"
            >
              Промпт →
            </Link>
          </div>
        </div>
      </motion.div>

      <SyntxModal
        isOpen={showSyntxModal}
        onClose={() => setShowSyntxModal(false)}
        promptText={promptForGenerate}
      />
    </>
  );
}
