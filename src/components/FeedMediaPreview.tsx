'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { TEXT_PROMPT_FEED_PLACEHOLDER } from '@/lib/images';
import { buildVkVideoEmbedUrl, hasVkVideoEmbed } from '@/lib/vkVideo';

export type FeedMediaVariant = 'fill' | 'intrinsic';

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
  /** Если заданы — показываем iframe ВК вместо &lt;video&gt; (как YouTube). */
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  vkVideoHash?: string | null;
}

/**
 * В ленте для видео нужен {@code <video>}: mp4 в {@code <img>} не грузится → onError и заглушка «мозг».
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
  vkVideoHash,
}: FeedMediaPreviewProps) {
  const [src, setSrc] = useState(initialSrc);
  const isVideo = mediaType === 'video';

  useEffect(() => {
    setSrc(initialSrc);
  }, [initialSrc]);

  const onMediaError = () => setSrc(TEXT_PROMPT_FEED_PLACEHOLDER);

  if (hasVkVideoEmbed(mediaType, vkVideoOwnerId, vkVideoId)) {
    const embedSrc = buildVkVideoEmbedUrl(
      Number(vkVideoOwnerId),
      Number(vkVideoId),
      vkVideoHash,
    );
    const iframeClass =
      variant === 'fill'
        ? `absolute inset-0 w-full h-full border-0 ${mediaClassName ?? ''}`
        : `w-full aspect-video rounded-xl border-0 ${mediaClassName ?? ''}`;

    return (
      <div className={variant === 'fill' ? `absolute inset-0 ${className ?? ''}` : className}>
        <iframe
          src={embedSrc}
          title={alt}
          className={iframeClass.trim()}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  if (isVideo) {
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

  if (variant === 'fill') {
    return (
      <div className={`absolute inset-0 ${className ?? ''}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={mediaClassName}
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
        className={mediaClassName}
        unoptimized
        priority={priority}
        onError={onMediaError}
      />
    </div>
  );
}
