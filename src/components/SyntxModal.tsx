'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

/** Must match `postMessage` type in `public/cdn/magikbook-partner-banner.html`. */
export const SYNTX_PARTNER_POSTMESSAGE_TYPE = 'syntx_partner_cta';

const YM_COUNTER_ID = 87561050;
const YM_GOAL = 'syntx_partner_click';

export interface SyntxModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Reserved for future pre-fill (e.g. iframe query). */
  promptText?: string;
}

function fireSyntxMetrikaGoal(): void {
  if (typeof window === 'undefined') return;
  const w = window as Window & { ym?: (id: number, method: string, goal: string) => void };
  if (typeof w.ym === 'function') {
    w.ym(YM_COUNTER_ID, 'reachGoal', YM_GOAL);
  }
}

export function SyntxModal({ isOpen, onClose, promptText }: SyntxModalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const iframeSrc = useMemo(() => {
    const base = '/cdn/magikbook-partner-banner.html?embed=1';
    if (!promptText?.trim()) return base;
    const q = new URLSearchParams();
    q.set('embed', '1');
    q.set('prompt', promptText.slice(0, 500));
    return `/cdn/magikbook-partner-banner.html?${q.toString()}`;
  }, [promptText]);

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if ((data as { type?: string }).type !== SYNTX_PARTNER_POSTMESSAGE_TYPE) return;
      fireSyntxMetrikaGoal();
      window.setTimeout(() => {
        onClose();
      }, 300);
    },
    [onClose],
  );

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isOpen, handleMessage]);

  const overlay = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Закрыть"
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="syntx-modal-title"
            className="relative z-[111] max-w-lg w-full max-h-[90vh] rounded-2xl overflow-hidden border border-primary/40 shadow-2xl shadow-primary/20 bg-[#0a0a0a]"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={(e) => e.stopPropagation()}
          >
            <span id="syntx-modal-title" className="sr-only">
              SYNTX.AI — партнёр MagikBook
            </span>
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/50 text-[#f3e8ff] hover:bg-black/70 border border-white/10 transition-colors"
              aria-label="Закрыть окно"
            >
              <X size={20} />
            </button>
            <iframe
              title="SYNTX.AI × MagikBook"
              src={iframeSrc}
              className="w-full border-0 min-h-[min(85vh,720px)] h-[72vh] sm:h-[78vh]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!mounted) {
    return null;
  }

  return createPortal(overlay, document.body);
}
