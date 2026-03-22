'use client';

import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/images';
import { Heart } from 'lucide-react';

interface BattlePrompt {
    id: string;
    title: string;
    prompt_text: string;
    preview_url: string | null;
    category: string;
}

interface BattleArenaProps {
    initialPair: BattlePrompt[];
}

export function BattleArena({ initialPair }: BattleArenaProps) {
    const [battleVote, setBattleVote] = useState<'left' | 'right' | null>(null);
    const [battlePair, setBattlePair] = useState<BattlePrompt[]>(initialPair);
    const [battleResults, setBattleResults] = useState<{ left_pct: number; right_pct: number } | null>(null);
    const [toastMessage, setToastMessage] = useState('');
    const isVotingRef = useRef(false);

    // Fallback if no pair provided
    useEffect(() => {
        if (battlePair.length < 2) {
            fetchNewPair();
        }
    }, []);

    const fetchNewPair = async () => {
        try {
            const res = await fetch('/api/battle/pair');
            if (!res.ok) return;
            const data = await res.json();
            if (Array.isArray(data.prompts) && data.prompts.length >= 2) {
                setBattlePair(data.prompts.slice(0, 2));
                setBattleVote(null);
                setBattleResults(null);
            }
        } catch (error) {
            console.error('Failed to fetch battle pair:', error);
        }
    };

    const handleBattleVote = useCallback(async (side: 'left' | 'right') => {
        if (isVotingRef.current || battleVote || battlePair.length < 2) return;
        isVotingRef.current = true;
        setBattleVote(side);

        const winnerId = side === 'left' ? battlePair[0].id : battlePair[1].id;
        const loserId = side === 'left' ? battlePair[1].id : battlePair[0].id;

        try {
            const voteRes = await fetch('/api/battle/vote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ winner_id: winnerId, loser_id: loserId }),
            });

            if (voteRes.ok) {
                setToastMessage('Ваш голос учтен! 🏆');
                setTimeout(() => setToastMessage(''), 3000);
                const voteData = await voteRes.json().catch(() => ({}));
                if (voteData.left_pct !== undefined && voteData.right_pct !== undefined) {
                    setBattleResults({ left_pct: voteData.left_pct, right_pct: voteData.right_pct });
                } else {
                    setBattleResults({ left_pct: 50, right_pct: 50 });
                }
            }

            setTimeout(() => {
                fetchNewPair();
                isVotingRef.current = false;
            }, 2500);
        } catch (error) {
            console.error('Failed to save vote:', error);
            isVotingRef.current = false;
        }
    }, [battlePair, battleVote]);

    if (battlePair.length < 2) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                    {[1, 2].map(i => (
                        <div key={i} className="relative rounded-2xl overflow-hidden animate-pulse">
                            <div className="aspect-square bg-[#2d0a52]/40" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-4 mb-6">
                {battlePair.map((prompt, index) => {
                    const side = index === 0 ? 'left' : 'right';
                    const isVoted = battleVote === side;
                    const isOtherVoted = battleVote && battleVote !== side;
                    const hasVoted = !!battleVote;
                    const showRating = hasVoted && battleResults;

                    return (
                        <motion.div
                            key={prompt.id}
                            initial={{ opacity: 0, x: index === 0 ? -20 : 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            onClick={() => !hasVoted && handleBattleVote(side)}
                            className={`relative rounded-2xl overflow-hidden cursor-pointer group transition-all ${
                                isVoted
                                    ? 'ring-2 ring-primary'
                                    : isOtherVoted
                                    ? 'opacity-50'
                                    : 'hover:ring-2 hover:ring-primary/50'
                            }`}
                        >
                            {/* Image */}
                            <div className="relative aspect-square">
                                <Image
                                    src={getImageUrl(prompt.preview_url)}
                                    alt={prompt.title}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />

                                {/* Heart icon in bottom right corner */}
                                <div
                                    className={`absolute bottom-3 right-3 z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                                        hasVoted
                                            ? isVoted
                                                ? 'bg-primary text-white'
                                                : 'bg-white/20 text-white/70'
                                            : 'bg-white/30 text-white/70 hover:bg-white/50 hover:text-white'
                                    }`}
                                >
                                    <Heart
                                        size={24}
                                        fill={isVoted ? 'currentColor' : 'none'}
                                        className="transition-all"
                                    />
                                </div>

                                {/* Rating badge - shows after voting */}
                                {showRating && (
                                    <div
                                        className={`absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full font-bold text-sm ${
                                            isVoted
                                                ? 'bg-primary text-white'
                                                : 'bg-white/80 text-[#1a0533]'
                                        }`}
                                    >
                                        {side === 'left' ? battleResults.left_pct : battleResults.right_pct}%
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Results bars - show after voting */}
            {battleVote && battleResults && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <div className="h-3 rounded-full bg-[#1a0533] overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${battleResults.left_pct}%` }}
                                    transition={{ duration: 0.5 }}
                                    className="h-full bg-primary"
                                />
                            </div>
                        </div>
                        <div className="flex-1">
                            <div className="h-3 rounded-full bg-[#1a0533] overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${battleResults.right_pct}%` }}
                                    transition={{ duration: 0.5 }}
                                    className="h-full bg-[#b87333]"
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
                    <div className="bg-[#1a0533] border border-primary text-[#f3e8ff] px-6 py-3 rounded-xl shadow-lg shadow-primary/20 font-bold flex items-center gap-3">
                        <span className="text-xl">✨</span>
                        {toastMessage}
                    </div>
                </div>
            )}
        </div>
    );
}
