'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Sparkles, Copy } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/categories';

interface DailyPromptProps {
    prompt: {
        id: string;
        title: string;
        promptText: string;
        category: string;
    } | null;
}

export function DailyPromptMagic({ prompt }: DailyPromptProps) {
    const [revealed, setRevealed] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!prompt) return;
        await navigator.clipboard.writeText(prompt.promptText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!prompt) return null;

    const category = getCategoryBySlug(prompt.category);

    return (
        <div className="max-w-3xl mx-auto">
            <div className="relative p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52] border-2 border-primary/50 glow-purple">
                <div className="absolute -top-3 left-6 px-4 py-1 rounded-full bg-red-500 text-white font-bold text-sm">
                    HOT
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-sm mb-3">
                    <span>{category?.emoji || '🔮'}</span>
                    <span>{category?.title || 'Промпт дня'}</span>
                </div>

                <h3 className="text-xl md:text-2xl font-cinzel font-bold text-[#f3e8ff] mb-4">
                    {prompt.title}
                </h3>

                {!revealed ? (
                    <div className="text-center py-4">
                        <motion.button
                            onClick={() => setRevealed(true)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all"
                        >
                            <Sparkles size={20} />
                            <span>Раскрыть промпт</span>
                        </motion.button>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.5 }}
                    >
                        <pre className="p-4 mb-4 rounded-xl bg-[#0d0118] border-l-4 border-primary text-[#f3e8ff]/90 font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto">
                            {prompt.promptText}
                        </pre>

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={handleCopy}
                                className={`flex-1 md:flex-none py-3 px-6 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 ${copied
                                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                        : 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30'
                                    }`}
                            >
                                <Copy size={16} />
                                <span>{copied ? 'Скопировано!' : 'Скопировать'}</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
