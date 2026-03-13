'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function HeroActions() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
            <Link href="/my-prompt">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-3 px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg transition-all duration-300 glow-purple-lg hover:glow-purple animate-glow-pulse"
                >
                    <Sparkles size={24} />
                    <span>Свой ПРОМПТ</span>
                </motion.button>
            </Link>

            <Link href="/feed">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 rounded-xl border-2 border-[#b87333]/50 text-[#f3e8ff] font-semibold text-lg hover:border-[#b87333] hover:bg-[#b87333]/10 transition-all duration-300"
                >
                    Лента ПРОМПТОВ
                </motion.button>
            </Link>
        </motion.div>
    );
}
