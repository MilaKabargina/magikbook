'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import type { FeedItem } from '@/types';
import { Heart, Copy, Video as VideoIcon } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/categories';
import { getSessionToken } from '@/lib/session';
import { getImageUrl } from '@/lib/images';
import Link from 'next/link';
import Image from 'next/image';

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
  const [likes, setLikes] = useState(item.likes);
  const [liked, setLiked] = useState(false);
  const [showParticles, setShowParticles] = useState(false);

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

  const categoryTags = item.categories.slice(0, compact ? 1 : 3).map((slug) => getCategoryBySlug(slug));
  const mainCategory = categoryTags[0];
  const gradientClass = mainCategory ? getCategoryColor(mainCategory.slug) : 'from-purple-500 via-pink-500 to-rose-500';

  if (compact) {
    // Compact version for grid layout
    return (
      <Link href={`/prompt/${item.id}`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
          whileHover={{ y: -4, scale: 1.02 }}
          className="group relative rounded-xl overflow-hidden cursor-pointer bg-[#1a0533] block shadow-lg shadow-black/20"
        >
          {/* Animated border gradient */}
          <div className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-0 group-hover:opacity-30 transition-opacity duration-300`} />

          {/* Square Image */}
          <div className="relative aspect-square overflow-hidden">
            <Image
              src={getImageUrl(item.previewUrl)}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              unoptimized
            />

            {/* Category badge - top left */}
            {mainCategory && (
              <div className="absolute top-2 left-2 z-10">
                <span className="px-2 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs text-white border border-white/20">
                  {mainCategory.emoji}
                </span>
              </div>
            )}

            {/* Video badge */}
            {item.mediaType === 'video' && (
              <div className="absolute top-2 right-2 z-10 px-2 py-1 rounded-full bg-purple-600/80 backdrop-blur-sm flex items-center gap-1">
                <VideoIcon size={10} className="text-white" />
              </div>
            )}

            {/* Hover overlay with title */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2">
              <h3 className="text-white font-bold text-xs line-clamp-2 drop-shadow-lg">
                {item.title}
              </h3>
            </div>
          </div>

          {/* Bottom bar - compact */}
          <div
            className="relative flex items-center justify-between px-2 py-1.5 bg-[#0d0118] border-t border-white/5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Like Button */}
            <motion.button
              onClick={handleLike}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center gap-1 transition-colors ${
                liked ? 'text-pink-500' : 'text-[#f3e8ff]/60 hover:text-pink-400'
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

            {/* Copy count */}
            <span className="flex items-center gap-1 text-[#f3e8ff]/40 text-xs">
              <Copy size={12} />
              <span className="tabular-nums">{item.copies}</span>
            </span>
          </div>
        </motion.div>
      </Link>
    );
  }

  // Full version (original)
  return (
    <>
      {/* Card - fully clickable */}
      <Link href={`/prompt/${item.id}`}>
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          whileHover={{ y: -8, scale: 1.02 }}
          className="group relative rounded-2xl overflow-hidden cursor-pointer bg-[#1a0533]/50 block shadow-2xl shadow-black/30"
        >
          {/* Animated border gradient */}
          <div className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />

          {/* Image */}
          <div className="relative overflow-hidden">
            <Image
              src={getImageUrl(item.previewUrl)}
              alt={item.title}
              width={400}
              height={600}
              className="w-full h-auto object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
              unoptimized
            />

            {/* Colorful gradient overlay at bottom */}
            <div className={`absolute inset-0 bg-gradient-to-t ${gradientClass} opacity-0 group-hover:opacity-30 transition-opacity duration-500 mix-blend-overlay`} />

            {/* Video badge */}
            {item.mediaType === 'video' && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 backdrop-blur-sm flex items-center gap-1.5 shadow-lg shadow-purple-500/30"
              >
                <VideoIcon size={14} className="text-white" />
                <span className="text-xs text-white font-bold">VIDEO</span>
              </motion.div>
            )}

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
              <motion.h3
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                className="text-white font-bold text-lg mb-3 line-clamp-2 drop-shadow-lg"
              >
                {item.title}
              </motion.h3>

              {/* Category pills */}
              <div className="flex flex-wrap gap-2 mb-3">
                {categoryTags.map((cat, idx) =>
                  cat ? (
                    <motion.span
                      key={cat.slug}
                      initial={{ scale: 0, x: -20 }}
                      whileInView={{ scale: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs text-white border border-white/30 shadow-sm"
                    >
                      {cat.emoji} {cat.title}
                    </motion.span>
                  ) : null
                )}
              </div>
            </div>
          </div>

          {/* Bottom bar with animated like counter */}
          <div
            className="relative flex items-center justify-between px-4 py-3 bg-[#0d0118]/90 backdrop-blur-md border-t border-white/5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-5 text-sm">
              {/* Animated Like Button */}
              <motion.button
                onClick={handleLike}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`flex items-center gap-1.5 transition-colors ${
                  liked
                    ? 'text-pink-500'
                    : 'text-[#f3e8ff]/70 hover:text-pink-400'
                }`}
              >
                <div className="relative">
                  <motion.div
                    animate={liked ? { scale: [1, 1.3, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <Heart
                      size={18}
                      fill={liked ? '#ec4899' : 'none'}
                      strokeWidth={liked ? 0 : 2}
                      className={liked ? 'drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]' : ''}
                    />
                  </motion.div>

                  {/* Heart particles animation */}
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
                            <Heart
                              size={8}
                              fill="#ec4899"
                              className="text-pink-500"
                            />
                          </motion.div>
                        ))}
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* Animated counter */}
                <motion.span
                  key={likes}
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="font-bold tabular-nums"
                >
                  {likes}
                </motion.span>
              </motion.button>

              {/* Copy counter */}
              <span className="flex items-center gap-1.5 text-[#f3e8ff]/50">
                <Copy size={16} />
                <span className="tabular-nums">{item.copies}</span>
              </span>
            </div>

            {/* Remix badge */}
            {item.remixes > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs px-2 py-1 rounded-full bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-pink-300 border border-pink-500/30"
              >
                🔀 {item.remixes}
              </motion.span>
            )}
          </div>
        </motion.div>
      </Link>
    </>
  );
}
