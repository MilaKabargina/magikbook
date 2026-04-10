'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { TEXT_PROMPT_FEED_PLACEHOLDER, isFeedBrainPlaceholder } from '@/lib/images';
import { hasVkVideoEmbed } from '@/lib/vkVideo';
import { VkVideoPreview } from '@/components/VkVideoPreview';

export type FeedMediaVariant = 'fill' | 'intrinsic';

/**
 * Путь в URL похож на видеофайл, который корректно играет в {@code <video>}.
 * Обложки jpg/png/webp/svg и заглушки — false (нужен {@code <img>}/next/image).
 */
function isLikelyVideoFileUrl(src: string): boolean {
  if (!src || isFeedBrainPlaceholder(src)) {
    return false;
  }
  const pathOnly = src.split('?')[0].split('#')[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|m3u8)$/i.test(pathOnly);
}

export interface FeedMediaPreviewProps {
  /** URL превью (картинка или mp4/webm). */
  src: string;
  mediaType: string;
  alt: string;
  variant: FeedMediaVariant;
  /** className на обёртке (fill: нужен relative + размеры у родителя). */
  className?: string;
  /** Стили для img/video (object-cover и т.д.). */
  mediaClassName?: string;
  sizes?: string;
  priority?: boolean;
  /** Для плиток: зацикленное беззвучное превью. */
  videoLoop?: boolean;
  /** Показать нативные controls (страница промпта); в ленте обычно false. */
  videoControls?: boolean;
  /** Если заданы — превью + кнопка «Открыть в ВКонтакте» (без iframe). */
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  /** Зарезервировано (раньше для video_ext). */
  vkVideoHash?: string | null;
}

/**
 * Для видео без VK: {@code <video>} только если {@code src} — видеофайл (mp4/webm/…).
 * Растровая обложка из {@code result_image_url} рендерится через next/image, иначе пустой кадр.
 */
export function FeedMediaPreview({
  src: initialSrc,
  mediaType,
  alt,
  variant,
  className,
  mediaClassName,
  sizes,
  priority,
  videoLoop = true,
  videoControls = false,
  vkVideoOwnerId,
  vkVideoId,
}: FeedMediaPreviewProps) {
  const [src, setSrc] = useState(initialSrc);
  const isVideo = mediaType === 'video';
  const placeholderVisual = isFeedBrainPlaceholder(src);

  useEffect(() => {
    setSrc(initialSrc);
  }, [initialSrc]);

  const onMediaError = () => setSrc(TEXT_PROMPT_FEED_PLACEHOLDER);

  if (hasVkVideoEmbed(mediaType, vkVideoOwnerId, vkVideoId)) {
    return (
      <VkVideoPreview
        previewSrc={src}
        alt={alt}
        ownerId={Number(vkVideoOwnerId)}
        videoId={Number(vkVideoId)}
        variant={variant === 'fill' ? 'fill' : 'intrinsic'}
        className={className}
        mediaClassName={mediaClassName}
        sizes={sizes}
        priority={priority}
      />
    );
  }

  if (isVideo && isLikelyVideoFileUrl(src)) {
    const videoClasses =
      variant === 'fill'
        ? `absolute inset-0 w-full h-full object-cover ${mediaClassName ?? ''}`
        : `w-full h-auto object-contain ${mediaClassName ?? ''}`;

    return (
      <>
        {variant === 'fill' ? (
          <div className={`absolute inset-0 ${className ?? ''}`}>
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video
              src={src}
              className={videoClasses.trim()}
              muted
              playsInline
              loop={videoLoop}
              preload="metadata"
              aria-label={alt}
              onError={onMediaError}
            />
          </div>
        ) : (
          <div className={className}>
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video
              src={src}
              className={videoClasses.trim()}
              muted={!videoControls}
              playsInline
              controls={videoControls}
              loop={videoControls ? false : videoLoop}
              preload="metadata"
              aria-label={alt}
              onError={onMediaError}
            />
          </div>
        )}
      </>
    );
  }

  const imageFillClass =
    `${mediaClassName ?? ''} ${placeholderVisual ? 'object-cover !object-center min-h-full min-w-full' : ''}`.trim();

  if (variant === 'fill') {
    return (
      <div className={`absolute inset-0 ${className ?? ''}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={imageFillClass}
          unoptimized
          priority={priority}
          onError={onMediaError}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <Image
        src={src}
        alt={alt}
        width={800}
        height={1200}
        sizes={sizes}
        className={`${mediaClassName ?? ''} ${placeholderVisual ? 'w-full h-auto min-h-[12rem] object-cover object-center' : ''}`.trim()}
        unoptimized
        priority={priority}
        onError={onMediaError}
      />
    </div>
  );
}
