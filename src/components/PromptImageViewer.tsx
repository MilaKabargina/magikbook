'use client';

import { useState, useEffect } from 'react';
import { Lightbox } from '@/components/Lightbox';
import { FeedMediaPreview } from '@/components/FeedMediaPreview';
import {
  getFeedPreviewUrl,
  getImageUrl,
  isFeedBrainPlaceholder,
  isVideoFeedPlaceholder,
} from '@/lib/images';

export interface PromptImageViewerProps {
  alt: string;
  priority?: boolean;
  /** Extra classes on the outer wrapper (default `mb-4` if omitted). */
  className?: string;
  /** Сырой preview_url из API + тип медиа (плейсхолдер и onError как в ленте). */
  previewUrl?: string | null;
  mediaType?: string;
  /** Прямой URL (например result_image_url), через getImageUrl + fallback при ошибке. */
  directSrc?: string | null;
  /** Если directSrc не задан — подставляется в общий resolver вместе с previewUrl. */
  resultImageUrl?: string | null;
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  vkVideoHash?: string | null;
}

export function PromptImageViewer({
  alt,
  priority = false,
  className,
  previewUrl,
  mediaType = 'image',
  directSrc,
  resultImageUrl,
  vkVideoOwnerId,
  vkVideoId,
  vkVideoHash,
}: PromptImageViewerProps) {
  const marginClass = className ?? 'mb-4';
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [imgSrc, setImgSrc] = useState(() =>
    directSrc != null && String(directSrc).trim() !== ''
      ? getImageUrl(directSrc)
      : getFeedPreviewUrl(previewUrl, mediaType, resultImageUrl, 'viewer'),
  );

  useEffect(() => {
    const next =
      directSrc != null && String(directSrc).trim() !== ''
        ? getImageUrl(directSrc)
        : getFeedPreviewUrl(previewUrl, mediaType, resultImageUrl, 'viewer');
    setImgSrc(next);
  }, [directSrc, previewUrl, mediaType, resultImageUrl]);

  const useBottomCrop =
    isFeedBrainPlaceholder(imgSrc) ||
    (mediaType === 'video' && isVideoFeedPlaceholder(imgSrc));

  return (
    <>
      <div
        className={`relative w-full rounded-xl overflow-hidden cursor-zoom-in group ${marginClass}`}
        onClick={() => setLightboxOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setLightboxOpen(true);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={mediaType === 'video' ? 'Открыть видео полностью' : 'Открыть изображение полностью'}
      >
        <FeedMediaPreview
          variant="intrinsic"
          src={imgSrc}
          mediaType={mediaType}
          alt={alt}
          presentation="full"
          mediaClassName={`w-full h-auto rounded-xl transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.08] ${
            useBottomCrop ? 'object-contain object-bottom' : 'object-contain'
          }`}
          sizes="(max-width: 768px) 100vw, 800px"
          priority={priority}
          videoControls={false}
          videoLoop
          vkVideoOwnerId={vkVideoOwnerId}
          vkVideoId={vkVideoId}
          vkVideoHash={vkVideoHash}
        />
        <div
          className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center rounded-xl pointer-events-none"
          aria-hidden
        >
          <span
            className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded-full bg-black/60 text-white text-sm backdrop-blur-sm"
          >
            🔍 Открыть полностью
          </span>
        </div>
      </div>
      <Lightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={imgSrc}
        alt={alt}
        mediaType={mediaType}
        vkVideoOwnerId={vkVideoOwnerId}
        vkVideoId={vkVideoId}
        vkVideoHash={vkVideoHash}
      />
    </>
  );
}
