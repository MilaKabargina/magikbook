'use client';

import { useState } from 'react';
import { SyntxModal } from '@/components/SyntxModal';

const HERO_BUTTON_CLASS =
  `group relative flex items-center justify-center gap-3 rounded-2xl
   font-black uppercase tracking-wide
   bg-gradient-to-r from-copper/40 via-amber-800/30 to-primary/40
   border-2 border-amber-400/70 hover:border-amber-300
   text-amber-100 hover:text-white
   shadow-[0_0_28px_rgba(234,179,8,0.35),inset_0_1px_0_rgba(255,255,255,0.15)]
   hover:shadow-[0_0_40px_rgba(251,191,36,0.55)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]`;

/** Стили кнопки в одном ряду с «Скопировать» / «В Гримуар» (ненавязчивый партнёрский CTA). */
const ACTION_ROW_BUTTON_CLASS =
  'rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 border ' +
  'border-copper/35 bg-card/80 hover:bg-copper/12 text-amber-700 dark:text-amber-200 hover:text-amber-600 dark:hover:text-amber-100';

export interface PromptSyntxCtaProps {
  promptText?: string;
  /** `hero` — крупная CTA (битва, my-prompt). `featured` — крупная по центру. `actionRow` — четвёртая кнопка в ряду действий. */
  variant?: 'inline' | 'hero' | 'featured' | 'actionRow';
  className?: string;
}

export function PromptSyntxCta({
  promptText,
  variant = 'inline',
  className = '',
}: PromptSyntxCtaProps) {
  const [showSyntxModal, setShowSyntxModal] = useState(false);

  const isHero = variant === 'hero';
  const isFeatured = variant === 'featured';
  const isActionRow = variant === 'actionRow';
  const isLargeCta = isHero || isFeatured;

  if (isActionRow) {
    return (
      <>
        <div className={`flex-1 min-w-0 md:flex-none ${className}`.trim()}>
          <button
            type="button"
            onClick={() => setShowSyntxModal(true)}
            className={`w-full ${ACTION_ROW_BUTTON_CLASS} py-3 px-4 sm:px-6`}
          >
            <span className="text-base leading-none opacity-90 shrink-0" aria-hidden>
              ✨
            </span>
            <span className="text-center leading-tight sm:whitespace-nowrap">Создать в SYNTX</span>
          </button>
        </div>
        <SyntxModal
          isOpen={showSyntxModal}
          onClose={() => setShowSyntxModal(false)}
          promptText={promptText}
        />
      </>
    );
  }

  const wrapperClass = isFeatured
    ? `mt-6 flex w-full flex-col items-center justify-center ${className}`
    : isHero
      ? `mt-0 flex flex-col sm:flex-row sm:items-center sm:justify-center ${className}`
      : `mt-4 flex flex-wrap gap-2 ${className}`;

  const largeButtonClass = isFeatured
    ? `${HERO_BUTTON_CLASS} w-full max-w-sm px-7 py-3.5 text-sm sm:text-base`
    : `${HERO_BUTTON_CLASS} w-full sm:w-auto px-8 py-4 text-base sm:text-lg`;

  return (
    <>
      <div className={wrapperClass}>
        <button
          type="button"
          onClick={() => setShowSyntxModal(true)}
          className={
            isLargeCta
              ? largeButtonClass
              : `flex items-center gap-1.5 px-3 py-1.5 rounded-full
             bg-gradient-to-r from-copper/20 to-primary/20
             border border-copper/40 hover:border-copper/70
             text-copper hover:text-copper/90
             text-xs font-bold transition-all hover:scale-105`
          }
        >
          {isLargeCta ? (
            <>
              <span className={`${isFeatured ? 'text-xl sm:text-2xl' : 'text-2xl'} drop-shadow-md`} aria-hidden>
                ✨
              </span>
              <span className="drop-shadow-[0_0_14px_rgba(251,191,36,0.75)]">СОЗДАТЬ СВОЮ</span>
            </>
          ) : (
            <>
              <span>✨</span>
              <span>СОЗДАТЬ СВОЮ</span>
            </>
          )}
        </button>
      </div>
      <SyntxModal
        isOpen={showSyntxModal}
        onClose={() => setShowSyntxModal(false)}
        promptText={promptText}
      />
    </>
  );
}
