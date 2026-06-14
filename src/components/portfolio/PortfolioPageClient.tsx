'use client';

import { useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MasonryImageGrid } from '@/components/MasonryImageGrid';
import type { PortfolioApiResponse } from '@/types';
import { getImageUrl } from '@/lib/images';
import { pluralRu } from '@/lib/pluralRu';
import { Heart, Copy, Share2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

function toMasonryItems(data: PortfolioApiResponse) {
  return data.prompts.map((p) => ({
    id: p.id,
    title: p.title,
    preview_url: p.preview_url ?? null,
    result_image_url: p.result_image_url,
    category: p.category,
    media_type: p.media_type,
    likes_count: p.likes_count ?? 0,
    copies: p.copies ?? 0,
    vkVideoOwnerId: p.vkVideoOwnerId ?? p.vk_video_owner_id ?? null,
    vkVideoId: p.vkVideoId ?? p.vk_video_id ?? null,
    vkVideoHash: p.vkVideoHash ?? p.vk_video_hash ?? null,
    author_username: data.user.username,
    author_avatar_url: data.user.avatar_url ?? null,
  }));
}

interface PortfolioPageClientProps {
  data: PortfolioApiResponse;
}

export function PortfolioPageClient({ data }: PortfolioPageClientProps) {
  const items = useMemo(() => toMasonryItems(data), [data]);

  const totalLikes = useMemo(
    () => data.prompts.reduce((s, p) => s + (p.likes_count || 0), 0),
    [data.prompts],
  );

  const topElo = data.prompts[0]?.elo_rating;

  const shareProfile = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/u/${data.user.username}` : '';
    const sharePayload = {
      title: `Портфолио ${data.user.username}`,
      text: 'Визуальные промпты на MagikBook',
      url: shareUrl,
    };
    try {
      if (navigator.share && navigator.canShare?.(sharePayload)) {
        await navigator.share(sharePayload);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Ссылка скопирована');
      }
    } catch {
      /* отмена */
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center gap-6 mb-10">
        <div className="w-24 h-24 rounded-full overflow-hidden ring-2 ring-primary/30 bg-card flex items-center justify-center shrink-0">
          {data.user.avatar_url ? (
            <Image
              src={getImageUrl(data.user.avatar_url)}
              alt={`Аватар ${data.user.username}`}
              width={96}
              height={96}
              className="object-cover w-full h-full"
              unoptimized
            />
          ) : (
            <span className="text-3xl font-cinzel text-muted-foreground">
              {data.user.username.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl md:text-4xl font-cinzel font-bold text-foreground truncate">
            {data.user.username}
          </h1>
          <p className="text-muted-foreground mt-1">
            {data.prompts.length} {pluralRu(data.prompts.length, ['арт', 'арта', 'артов'])} в портфолио
            {topElo != null ? ` · топ ELO ${topElo}` : ''}
            {totalLikes > 0 ? ` · ${totalLikes} лайков` : ''}
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={() => void shareProfile()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Share2 size={16} />
              Поделиться профилем
            </button>
            <Link
              href="/feed"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/40 text-primary text-sm font-medium hover:bg-primary/10"
            >
              <Sparkles size={16} />
              В ленту
            </Link>
          </div>
        </div>
      </div>

      {data.prompts.length === 0 ? (
        <p className="text-center text-muted-foreground py-20">
          У этого автора пока нет опубликованных изображений или видео.
        </p>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
            <Heart size={16} className="text-red-400" />
            <span>{totalLikes} лайков на работах</span>
            <span className="mx-2">·</span>
            <Copy size={16} className="text-green-400" />
            <span>
              {data.prompts.reduce((s, p) => s + (p.copies || 0), 0)} копий
            </span>
          </div>
          <MasonryImageGrid items={items} />
        </>
      )}
    </div>
  );
}
