'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { FeedItem } from '@/types';
import { Heart, Copy, Sparkles, Video as VideoIcon } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/categories';
import { getSessionToken } from '@/lib/session';
import { getToken } from '@/lib/auth';
import { getImageUrl } from '@/lib/images';
import Link from 'next/link';
import Image from 'next/image';

interface FeedCardProps {
  item: FeedItem;
}

export function FeedCard({ item }: FeedCardProps) {
  const [likes, setLikes] = useState(item.likes);
  const [liked, setLiked] = useState(false);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (liked) return;
    setLiked(true);
    setLikes((prev) => prev + 1);
    try {
      const token = getToken();
      await fetch(`/api/prompts/${item.id}/like`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'X-Session-Token': getSessionToken(),
        },
      });
    } catch (error) {
      console.error('Failed to like prompt:', error);
      setLiked(false);
      setLikes((prev) => Math.max(prev - 1, 0));
    }
  };

  const categoryTags = item.categories.slice(0, 3).map((slug) => getCategoryBySlug(slug));

  return (
    <>
      {/* Card - fully clickable */}
      <Link href={`/prompt/${item.id}`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="group relative rounded-2xl overflow-hidden cursor-pointer bg-[#1a0533]/50 block"
        >
          {/* Image */}
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image
              src={getImageUrl(item.previewUrl)}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />

            {/* Video badge */}
            {item.mediaType === 'video' && (
              <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/70 backdrop-blur-sm flex items-center gap-1">
                <VideoIcon size={14} className="text-white" />
                <span className="text-xs text-white font-bold">VIDEO</span>
              </div>
            )}

            {/* "Раскрыть промпт" button - top left corner */}
            <div className="absolute top-3 left-3 z-10">
              <div className="py-2 px-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-lg">
                <Sparkles size={14} />
                <span>Раскрыть промпт</span>
              </div>
            </div>

            {/* Hover overlay - simplified */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
              <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>

              {/* Category pills */}
              <div className="flex flex-wrap gap-2 mb-3">
                {categoryTags.map((cat) =>
                  cat ? (
                    <span
                      key={cat.slug}
                      className="px-2 py-1 rounded-full bg-[#b87333]/30 backdrop-blur-sm text-xs text-white border border-[#b87333]/50"
                    >
                      {cat.emoji} {cat.title}
                    </span>
                  ) : null
                )}
              </div>
            </div>
          </div>

          {/* Bottom bar - minimal, with just likes */}
          <div
            className="flex items-center justify-between px-3 py-2 bg-[#0d0118]/80 backdrop-blur-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4 text-sm text-[#f3e8ff]/70">
              <button
                onClick={handleLike}
                className="flex items-center gap-1 hover:text-primary transition-colors"
              >
                <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
                {likes}
              </button>
              <span className="flex items-center gap-1">
                <Copy size={14} />
                {item.copies}
              </span>
            </div>

            {item.remixes > 0 && (
              <span className="text-xs text-[#b87333]">🔀 {item.remixes} ремикса</span>
            )}
          </div>
        </motion.div>
      </Link>
    </>
  );
}
