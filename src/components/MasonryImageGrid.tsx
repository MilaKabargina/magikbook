'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { FeedMediaPreview } from '@/components/FeedMediaPreview';
import { getFeedPreviewUrl, getImageUrl, isFeedBrainPlaceholder, isVideoFeedPlaceholder } from '@/lib/images';
import { getCategoryBySlug } from '@/lib/categories';
import { Heart, Copy, Video as VideoIcon } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { getSessionToken } from '@/lib/session';
import { buildVkVideoWatchUrl, getVkVideoEmbedFields } from '@/lib/vkVideo';

interface MasonryItem {
  id: string;
  title: string;
  preview_url: string | null;
  result_image_url?: string | null;
  category: string;
  media_type?: string;
  likes_count: number;
  copies: number;
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  vkVideoHash?: string | null;
  vk_video_owner_id?: number | null;
  vk_video_id?: number | null;
  vk_video_hash?: string | null;
  author_username?: string | null;
  author_avatar_url?: string | null;
}

interface MasonryImageGridProps {
  items: MasonryItem[];
}

// Generate gradient based on category
function getCategoryGradient(slug: string): string {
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
    'architecture': 'from-teal-400 via-cyan-500 to-blue-500',
    'interior': 'from-orange-400 via-amber-500 to-yellow-500',
    'fashion': 'from-rose-500 via-pink-500 to-fuchsia-500',
    'food': 'from-green-400 via-emerald-500 to-teal-500',
    'nature': 'from-lime-400 via-green-500 to-emerald-500',
    'space': 'from-indigo-500 via-purple-600 to-violet-700',
    'abstract': 'from-fuchsia-400 via-pink-500 to-rose-500',
    '3d': 'from-blue-400 via-indigo-500 to-purple-600',
    'pixel': 'from-red-400 via-orange-500 to-amber-500',
    'vector': 'from-cyan-400 via-teal-500 to-green-500',
  };
  return colors[slug] || 'from-purple-500 via-pink-500 to-rose-500';
}

// Random aspect ratios for Pinterest-style masonry
const aspectRatios = [
  'aspect-[3/4]',   // Portrait - 0.75
  'aspect-[4/5]',   // Portrait - 0.8
  'aspect-[2/3]',   // Portrait - 0.67
  'aspect-square',  // 1.0
  'aspect-[5/6]',   // Portrait - 0.83
];

function MasonryCard({ item, aspectClass }: { item: MasonryItem; aspectClass: string }) {
  const [likes, setLikes] = useState(item.likes_count);
  const [liked, setLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const mediaType = item.media_type ?? 'image';
  const [imgSrc, setImgSrc] = useState(() =>
    getFeedPreviewUrl(item.preview_url, mediaType, item.result_image_url, 'feed'),
  );

  useEffect(() => {
    setImgSrc(getFeedPreviewUrl(item.preview_url, mediaType, item.result_image_url, 'feed'));
  }, [item.preview_url, mediaType, item.result_image_url]);

  const category = getCategoryBySlug(item.category);
  const gradientClass = getCategoryGradient(item.category);
  const placeholderTile =
    isFeedBrainPlaceholder(imgSrc) ||
    (mediaType === 'video' && isVideoFeedPlaceholder(imgSrc));
  const vkEmbed = getVkVideoEmbedFields(item);
  const hasVk =
    vkEmbed.ownerId != null &&
    vkEmbed.videoId != null &&
    !Number.isNaN(Number(vkEmbed.ownerId)) &&
    !Number.isNaN(Number(vkEmbed.videoId));

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (liked) return;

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

      if (!res.ok) throw new Error('Failed to like');
      const data = await res.json();
      if (data.likes_count !== undefined) {
        setLikes(data.likes_count);
      }
    } catch (error) {
      setLiked(false);
      setLikes((prev) => Math.max(prev - 1, 0));
    }
  };

  return (
    <Link href={`/prompt/${item.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative rounded-xl overflow-hidden cursor-pointer mb-3 ${aspectClass}`}
        style={{ breakInside: 'avoid' }}
      >
        {/* Animated border on hover */}
        <motion.div
          className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-0 group-hover:opacity-30 transition-opacity duration-300 z-10 pointer-events-none`}
        />

        <FeedMediaPreview
          variant="fill"
          presentation="feed"
          src={imgSrc}
          mediaType={mediaType}
          alt={item.title}
          mediaClassName={`${
            placeholderTile ? 'object-cover w-full h-full min-h-0' : 'object-cover'
          } transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.12]`}
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
          videoLoop
          vkVideoOwnerId={vkEmbed.ownerId}
          vkVideoId={vkEmbed.videoId}
          vkVideoHash={vkEmbed.hash}
        />

        {/* Category badge */}
               {category && (
          <div className="absolute top-2 left-2 z-20">
            <span className="px-2 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs text-white border border-white/20">
              {category.emoji}
            </span>
          </div>
        )}

        {item.author_username && (
          <div
            className={`absolute z-[21] max-w-[min(85%,220px)] ${
              item.media_type === 'video' ? 'bottom-12 left-2' : 'bottom-2 left-2'
            }`}
          >
            <Link
              href={`/u/${item.author_username}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] text-white/95 backdrop-blur-sm border border-white/15 hover:bg-black/70"
            >
              {item.author_avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getImageUrl(item.author_avatar_url)}
                  alt={`Аватар ${item.author_username}`}
                  className="h-4 w-4 shrink-0 rounded-full object-cover"
                />
              ) : null}
              <span className="truncate">{item.author_username}</span>
            </Link>
          </div>
        )}

        {item.media_type === 'video' && (
          <div className="absolute bottom-3 left-2 right-2 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-600/85 backdrop-blur-sm border border-white/15">
              <VideoIcon size={12} className="text-white" />
              <span className="text-[10px] font-bold text-white uppercase">Video</span>
            </div>
            {hasVk ? (
              <a
                href={buildVkVideoWatchUrl(Number(vkEmbed.ownerId), Number(vkEmbed.videoId))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto inline-flex items-center justify-center rounded-full border border-primary/50 bg-background/90 px-2.5 py-1 text-[10px] font-bold text-foreground shadow-md transition hover:border-primary hover:bg-primary/20"
              >
                Открыть в VK
              </a>
            ) : (
              <span className="inline-flex items-center justify-center rounded-full border border-white/25 bg-black/55 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                Смотреть
              </span>
            )}
          </div>
        )}

        {/* Hover overlay */}
        <motion.div
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col justify-end p-3 z-20"
        >
          <h3 className="text-white font-semibold text-xs line-clamp-2 drop-shadow-lg mb-2">
            {item.title}
          </h3>

          {/* Stats */}
          <div className="flex items-center justify-between gap-2">
            {item.author_username ? (
              <Link
                href={`/u/${item.author_username}`}
                onClick={(e) => e.stopPropagation()}
                className="flex min-w-0 flex-1 items-center gap-1 text-[10px] text-white/90 hover:text-white"
              >
                {item.author_avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getImageUrl(item.author_avatar_url)}
                    alt={`Аватар ${item.author_username}`}
                    className="h-4 w-4 shrink-0 rounded-full object-cover"
                  />
                ) : null}
                <span className="truncate">{item.author_username}</span>
              </Link>
            ) : (
              <span />
            )}
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 transition-colors ${
                liked ? 'text-pink-500' : 'text-white/80 hover:text-pink-400'
              }`}
            >
              <Heart
                size={14}
                fill={liked ? '#ec4899' : 'none'}
                strokeWidth={liked ? 0 : 2}
              />
              <span className="text-xs font-medium">{likes}</span>
            </button>

            <span className="flex items-center gap-1 text-white/60 text-xs">
              <Copy size={12} />
              <span>{item.copies}</span>
            </span>
          </div>
        </motion.div>
      </motion.div>
    </Link>
  );
}

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function MasonryImageGrid({ items }: MasonryImageGridProps) {
  const [mounted, setMounted] = useState(false);

  // Shuffle only on client-side after mount to avoid hydration mismatch
  const shuffledItems = useMemo(() => {
    if (!mounted) return items;
    return shuffleArray(items);
  }, [items, mounted]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <div 
      className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3"
      style={{ columnFill: 'balance' }}
    >
      {shuffledItems.map((item, index) => (
        <MasonryCard
          key={item.id}
          item={item}
          aspectClass={aspectRatios[index % aspectRatios.length]}
        />
      ))}
    </div>
  );
}
