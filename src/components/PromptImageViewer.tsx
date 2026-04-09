'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Lightbox } from '@/components/Lightbox';

export interface PromptImageViewerProps {
  src: string;
  alt: string;
  priority?: boolean;
  /** Extra classes on the outer wrapper (default `mb-4` if omitted). */
  className?: string;
}

export function PromptImageViewer({ src, alt, priority = false, className }: PromptImageViewerProps) {
  const marginClass = className ?? 'mb-4';
  const [lightboxOpen, setLightboxOpen] = useState(false);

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
        aria-label="Открыть изображение полностью"
      >
        <Image
          src={src}
          alt={alt}
          width={800}
          height={1200}
          className="w-full h-auto object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.01]"
          sizes="(max-width: 768px) 100vw, 800px"
          priority={priority}
          unoptimized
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
      <Lightbox isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} src={src} alt={alt} />
    </>
  );
}
