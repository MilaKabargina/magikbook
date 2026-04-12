'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { isLikelyVideoFileUrl } from '@/lib/images';
import { hasVkVideoEmbed } from '@/lib/vkVideo';
import { VkVideoPreview } from '@/components/VkVideoPreview';

export interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
  alt: string;
  /** Для видео — рендер {@code <video controls>} вместо {@code <img>}. */
  mediaType?: string;
  /** Видео VK: превью + ссылка (без iframe). */
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  vkVideoHash?: string | null;
  /** e.g. z-[105] when stacking above feed cards but below SyntxModal */
  overlayClassName?: string;
}

export function Lightbox({
  isOpen,
  onClose,
  src,
  alt,
  mediaType,
  vkVideoOwnerId,
  vkVideoId,
  overlayClassName = 'z-[100]',
}: LightboxProps) {
  const vkLightbox = hasVkVideoEmbed(
    mediaType ?? '',
    vkVideoOwnerId ?? undefined,
    vkVideoId ?? undefined,
  );
  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onKeyDown]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={`fixed inset-0 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md ${overlayClassName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="presentation"
          onClick={onClose}
        >
          <motion.button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 text-foreground hover:bg-white/20 border border-white/20 transition-colors"
            aria-label="Закрыть"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <X size={24} />
          </motion.button>
          <motion.div
            className="relative max-w-[95vw] max-h-[95vh] flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            {vkLightbox && vkVideoOwnerId != null && vkVideoId != null ? (
              <VkVideoPreview
                previewSrc={src}
                alt={alt}
                ownerId={Number(vkVideoOwnerId)}
                videoId={Number(vkVideoId)}
                variant="lightbox"
              />
            ) : mediaType === 'video' && isLikelyVideoFileUrl(src) ? (
              /* eslint-disable-next-line jsx-a11y/media-has-caption */
              <video
                src={src}
                controls
                playsInline
                className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain rounded-lg"
                aria-label={alt}
              />
            ) : mediaType === 'video' ? (
              /* eslint-disable-next-line @next/next/no-img-element -- постер в ленте, в лайтбоксе без mp4 */
              <img
                src={src}
                alt={alt}
                className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain rounded-lg"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element -- arbitrary remote URLs in lightbox */
              <img
                src={src}
                alt={alt}
                className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain rounded-lg"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
