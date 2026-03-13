'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface CopyButtonProps {
  text: string;
  variant?: 'default' | 'large';
  className?: string;
}

export function CopyButton({ text, variant = 'default', className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Скопировано в буфер обмена!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Не удалось скопировать.');
    }
  };

  const isLarge = variant === 'large';

  return (
    <motion.button
      onClick={handleCopy}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative z-10 flex items-center gap-2
        ${isLarge ? 'px-6 py-3 text-base' : 'px-3 py-1.5 text-sm'}
        rounded-lg font-medium transition-all duration-300
        ${copied
          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
          : 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30'
        }
        ${className}
      `}
    >
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.div
            key="copied"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <Check size={isLarge ? 18 : 14} />
            <span>Скопировано</span>
          </motion.div>
        ) : (
          <motion.div
            key="copy"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <Copy size={isLarge ? 18 : 14} />
            <span>{isLarge ? 'Скопировать промпт' : 'Скопировать'}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
