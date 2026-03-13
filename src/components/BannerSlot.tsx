'use client';

import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

interface BannerSlotProps {
  id: string;
}

export function BannerSlot({ id }: BannerSlotProps) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#2d0a52] to-[#1a0533] border border-primary/30"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-primary/20">
            <Bot size={24} className="text-primary" />
          </div>
          <div>
            <p className="font-semibold text-[#f3e8ff] text-sm md:text-base">
              🤖 Нужен умный бот для бизнеса?
            </p>
            <p className="text-xs md:text-sm text-muted-foreground">
              Разрабатываем под ключ
            </p>
          </div>
        </div>
        <motion.a
          href="https://kamorka.online"
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition-all"
        >
          Узнать больше
        </motion.a>
      </div>
    </motion.div>
  );
}
