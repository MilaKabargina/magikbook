'use client';

import { useRef, useEffect } from 'react';
import { MessageSquare, Image as ImageIcon } from 'lucide-react';
import { HeroActions } from '@/components/HeroActions';

interface HeroSectionProps {
  totalCount: number;
  textCount: number;
  imageCount: number;
}

export function HeroSection({ totalCount, textCount, imageCount }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const scrollY = window.scrollY;
      // фон смещается в 0.35 от скорости скролла — создаёт глубину
      sectionRef.current.style.backgroundPosition = `40% calc(50% + ${scrollY * 0.35}px)`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative stars-bg"
      style={{
        backgroundImage: 'url(/mgbk-bg.webp)',
        backgroundSize: 'auto 100%',
        backgroundPosition: '40% calc(50% + 0px)',
        backgroundRepeat: 'no-repeat',
      }}
    >

      {/* Overlay gradient */}
      {/* Ambient glows */}
      <div className="absolute inset-0 opacity-30 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/30 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#b87333]/20 rounded-full blur-[100px]" />
      </div>

      {/* Content — left-aligned */}
      <div className="relative container mx-auto px-4 py-16 md:py-24 z-10">
        <div className="max-w-2xl text-left">
          <h1 className="font-cinzel text-4xl md:text-6xl lg:text-7xl font-bold text-[#f3e8ff] leading-tight mb-6">
            <span className="block">Магическая книга промптов</span>
            <span className="block text-gradient-gold">на все случаи жизни</span>
          </h1>

          <p className="text-lg md:text-xl text-[#f3e8ff]/80 mb-8 max-w-xl font-crimson">
            Отмазки, пикап, резюме, договоры, картинки и видео — готовые примеры промптов для нейросети и любой ситуации.
          </p>

          <HeroActions />

          {/* Stats */}
          <div className="mt-8 flex items-center justify-start gap-6 text-sm text-muted-foreground flex-wrap">
            {totalCount > 0 && (
              <span className="flex items-center gap-2">
                <span className="text-primary font-bold">{totalCount.toLocaleString('ru-RU')}+</span>
                <span>всего промптов</span>
              </span>
            )}
            <span className="flex items-center gap-2">
              <MessageSquare size={16} className="text-primary" />
              <span>{textCount > 0 ? textCount.toLocaleString('ru-RU') : '2 500+'} текстовых</span>
            </span>
            <span className="flex items-center gap-2">
              <ImageIcon size={16} className="text-[#b87333]" />
              <span>{imageCount > 0 ? imageCount.toLocaleString('ru-RU') : '1 300+'} картинок</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
