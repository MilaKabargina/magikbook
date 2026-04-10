'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  VIDEO_FEED_PLACEHOLDER,
  isFeedBrainPlaceholder,
  isVideoFeedPlaceholder,
} from '@/lib/images';
import { buildVkVideoWatchUrl } from '@/lib/vkVideo';

export interface VkVideoPreviewProps {
  /** Обложка превью (как в ленте). */
  previewSrc: string;
  alt: string;
  ownerId: number;
  videoId: number;
  variant: 'fill' | 'intrinsic' | 'lightbox';
  className?: string;
  mediaClassName?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Превью-картинка + CTA на страницу видео VK (без iframe — не зависит от video_ext и «файл не найден»).
 */
export function VkVideoPreview({
  previewSrc,
  alt,
  ownerId,
  videoId,
  variant,
  className,
  mediaClassName,
  sizes,
  priority,
}: VkVideoPreviewProps) {
  const [failed, setFailed] = useState(false);
  const src = failed ? VIDEO_FEED_PLACEHOLDER : previewSrc;
  const ph = isFeedBrainPlaceholder(src) || isVideoFeedPlaceholder(src);
  const vkUrl = buildVkVideoWatchUrl(ownerId, videoId);

  const cta = (
    <a
      href={vkUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-xl border border-primary/55 bg-[#0d0118]/90 px-5 py-2.5 text-sm font-bold text-[#f3e8ff] shadow-[0_0_24px_rgba(139,92,246,0.35)] transition hover:border-primary hover:bg-primary/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="text-primary" aria-hidden>
        ▶
      </span>
      Открыть в ВКонтакте
    </a>
  );

  const overlay = (
    <div className="pointer-events-none absolute inset-0 z-[1] flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 sm:p-4">
      {cta}
    </div>
  );

  if (variant === 'fill') {
    return (
      <div className={`absolute inset-0 ${className ?? ''}`}>
        <div className="relative h-full w-full min-h-0">
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes ?? '(max-width: 768px) 50vw, 25vw'}
            className={`object-cover ${ph ? 'min-h-full min-w-full object-center' : ''} ${mediaClassName ?? ''}`}
            unoptimized
            priority={priority}
            onError={() => setFailed(true)}
          />
          {overlay}
        </div>
      </div>
    );
  }

  if (variant === 'lightbox') {
    return (
      <div className={`flex flex-col items-center ${className ?? ''}`}>
        <div className="relative w-full max-w-[min(90vw,960px)] aspect-video overflow-hidden rounded-lg">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 90vw, 960px"
            className={ph ? 'object-cover bg-black/50' : 'object-contain bg-black/50'}
            unoptimized
            priority={priority}
            onError={() => setFailed(true)}
          />
          {overlay}
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        className={`relative w-full aspect-video overflow-hidden rounded-xl ${mediaClassName ?? ''}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? '(max-width: 768px) 100vw, 900px'}
          className="object-cover"
          unoptimized
          priority={priority}
          onError={() => setFailed(true)}
        />
        {overlay}
      </div>
    </div>
  );
}
