'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/images';
import { getCategoryBySlug } from '@/lib/categories';
import { Heart, Copy, Video as VideoIcon } from 'lucide-react';
import { useState } from 'react';
import { getSessionToken } from '@/lib/session';

interface MasonryItem {
  id: string;
  title: string;
  preview_url: string | null;
  category: string;
  media_type: string;
  likes_count: number;
  copies: number;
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

function MasonryCard({ item, heightClass }: { item: MasonryItem; heightClass: string }) {
  const [likes, setLikes] = useState(item.likes_count);
  const [liked, setLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const category = getCategoryBySlug(item.category);
  const gradientClass = getCategoryGradient(item.category);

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
        className={`group relative rounded-2xl overflow-hidden cursor-pointer ${heightClass}`}
      >
        {/* Animated border on hover */}
        <motion.div
          className={`absolute inset-0 bg-gradient-to-r ${gradientClass} opacity-0 group-hover:opacity-30 transition-opacity duration-300`}
        />

        {/* Image */}
        <Image
          src={getImageUrl(item.preview_url)}
          alt={item.title}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          unoptimized
        />

        {/* Category badge */}
        {category && (
          <div className="absolute top-3 left-3 z-10">
            <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-xs text-white border border-white/20">
              {category.emoji}
            </span>
          </div>
        )}

        {/* Video badge */}
        {item.media_type === 'video' && (
          <div className="absolute top-3 right-3 z-10 px-2 py-1 rounded-full bg-purple-600/80 backdrop-blur-sm">
            <VideoIcon size={12} className="text-white" />
          </div>
        )}

        {/* Hover overlay */}
        <motion.div
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex flex-col justify-end p-4"
        >
          <h3 className="text-white font-bold text-sm line-clamp-2 drop-shadow-lg mb-3">
            {item.title}
          </h3>

          {/* Stats */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 transition-colors ${
                liked ? 'text-pink-500' : 'text-white/80 hover:text-pink-400'
              }`}
            >
              <Heart
                size={16}
                fill={liked ? '#ec4899' : 'none'}
                strokeWidth={liked ? 0 : 2}
                className={liked ? 'drop-shadow-[0_0_6px_rgba(236,72,153,0.6)]' : ''}
              />
              <span className="text-xs font-medium">{likes}</span>
            </button>

            <span className="flex items-center gap-1 text-white/60 text-xs">
              <Copy size={14} />
              <span>{item.copies}</span>
            </span>
          </div>
        </motion.div>
      </motion.div>
    </Link>
  );
}

export function MasonryImageGrid({ items }: MasonryImageGridProps) {
  if (!items || items.length === 0) return null;

  // Shuffle items
  const shuffled = [...items].sort(() => Math.random() - 0.5);

  // Define height variations for masonry effect
  const heightClasses = [
    'aspect-[3/4]',   // Tall
    'aspect-square',  // Square
    'aspect-[4/5]',   // Medium tall
    'aspect-[3/4]',   // Tall
    'aspect-[4/3]',   // Wide
    'aspect-square',  // Square
  ];

  return (
    <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-3 md:gap-4 space-y-3 md:space-y-4">
      {shuffled.map((item, index) => (
        <div key={item.id} className="break-inside-avoid">
          <MasonryCard
            item={item}
            heightClass={heightClasses[index % heightClasses.length]}
          />
        </div>
      ))}
    </div>
  );
}
