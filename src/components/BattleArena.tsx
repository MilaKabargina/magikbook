'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/images';
import { Heart, Trophy, Users } from 'lucide-react';
import { getSessionToken } from '@/lib/session';

interface BattlePrompt {
    id: string;
    title: string;
    prompt_text: string;
    preview_url: string | null;
    category: string;
}

interface BattleResults {
    left_pct: number;
    right_pct: number;
    total_votes: number;
}

interface BattleArenaProps {
    initialPair: BattlePrompt[];
}

export function BattleArena({ initialPair }: BattleArenaProps) {
    const [battleVote, setBattleVote] = useState<'left' | 'right' | null>(null);
    const [battlePair, setBattlePair] = useState<BattlePrompt[]>(initialPair);
    const [battleResults, setBattleResults] = useState<BattleResults | null>(null);
    const [toastMessage, setToastMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isVotingRef = useRef(false);

    // Fallback if no pair provided
    useEffect(() => {
        if (battlePair.length < 2) {
            fetchNewPair();
        }
    }, []);

    const fetchNewPair = async () => {
        try {
            setIsLoading(true);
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
        } finally {
            setIsLoading(false);
        }
    };

    const handleBattleVote = useCallback(async (side: 'left' | 'right') => {
        if (isVotingRef.current || battleVote || battlePair.length < 2 || isLoading) return;
        isVotingRef.current = true;
        setBattleVote(side);

        const winnerId = side === 'left' ? battlePair[0].id : battlePair[1].id;
        const loserId = side === 'left' ? battlePair[1].id : battlePair[0].id;

        try {
            const sessionToken = getSessionToken();
            const voteRes = await fetch('/api/battle/vote', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-Session-Token': sessionToken,
                },
                credentials: 'include',
                body: JSON.stringify({ winner_id: winnerId, loser_id: loserId }),
            });

            if (voteRes.ok) {
                const voteData = await voteRes.json();
                setToastMessage(`Голос учтен! Всего голосов: ${voteData.total_votes || 0} 🏆`);
                setTimeout(() => setToastMessage(''), 3000);
                
                // Use real percentages from server
                if (voteData.left_pct !== undefined && voteData.right_pct !== undefined) {
                    setBattleResults({ 
                        left_pct: voteData.left_pct, 
                        right_pct: voteData.right_pct,
                        total_votes: voteData.total_votes || 0,
                    });
                }
            } else if (voteRes.status === 409) {
                setToastMessage('Вы уже голосовали в этой битве! ⚠️');
                setTimeout(() => setToastMessage(''), 3000);
                // Still fetch results even if already voted
                const voteData = await voteRes.json().catch(() => ({}));
                if (voteData.left_pct !== undefined) {
                    setBattleResults({ 
                        left_pct: voteData.left_pct, 
                        right_pct: voteData.right_pct,
                        total_votes: voteData.total_votes || 0,
                    });
                }
            } else if (voteRes.status === 401) {
                setToastMessage('Требуется авторизация! 🔒');
                setTimeout(() => {
                    setToastMessage('');
                    setBattleVote(null);
                }, 3000);
            }

            setTimeout(() => {
                fetchNewPair();
                isVotingRef.current = false;
            }, 3000);
        } catch (error) {
            console.error('Failed to save vote:', error);
            setToastMessage('Ошибка при голосовании 😢');
            setTimeout(() => {
                setToastMessage('');
                setBattleVote(null);
                isVotingRef.current = false;
            }, 2000);
        }
    }, [battlePair, battleVote, isLoading]);

    if (battlePair.length < 2 || isLoading) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                    {[1, 2].map(i => (
                        <div key={i} className="relative rounded-2xl overflow-hidden animate-pulse">
                            <div className="aspect-square bg-gradient-to-br from-[#2d0a52]/40 to-[#1a0533]/40" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Battle counter */}
            {battleResults && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-4 flex items-center justify-center gap-2 text-[#f3e8ff]/60"
                >
                    <Users size={18} />
                    <span className="text-sm">Всего голосов: <b className="text-primary">{battleResults.total_votes}</b></span>
                </motion.div>
            )}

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
                                    ? 'ring-4 ring-primary shadow-xl shadow-primary/30'
                                    : isOtherVoted
                                    ? 'opacity-40 grayscale'
                                    : 'hover:ring-2 hover:ring-primary/50 hover:shadow-lg'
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

                                {/* Winner crown */}
                                <AnimatePresence>
                                    {isVoted && (
                                        <motion.div
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            exit={{ scale: 0 }}
                                            className="absolute top-3 right-3 z-10"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
                                                <Trophy size={24} className="text-white" />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Heart icon for selection indicator */}
                                {!hasVoted && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        whileHover={{ scale: 1.1 }}
                                        className="absolute bottom-3 right-3 z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Heart size={24} className="text-white" />
                                    </motion.div>
                                )}

                                {/* Rating badge - shows after voting */}
                                {showRating && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className={`absolute top-3 left-3 z-10 px-4 py-2 rounded-full font-bold text-sm shadow-lg ${
                                            isVoted
                                                ? 'bg-gradient-to-r from-primary to-purple-600 text-white'
                                                : 'bg-white/90 text-[#1a0533]'
                                        }`}
                                    >
                                        {side === 'left' ? battleResults.left_pct : battleResults.right_pct}%
                                    </motion.div>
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
                    className="space-y-2"
                >
                    <div className="flex items-center gap-3 text-sm text-[#f3e8ff]/60 mb-2">
                        <span>Результаты голосования</span>
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <div className="h-4 rounded-full bg-[#1a0533] overflow-hidden border border-white/5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${battleResults.left_pct}%` }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    className="h-full bg-gradient-to-r from-primary to-purple-500"
                                />
                            </div>
                            <div className="text-center mt-1 text-sm text-[#f3e8ff]/70">
                                {battleResults.left_pct}%
                            </div>
                        </div>
                        <div className="flex-1">
                            <div className="h-4 rounded-full bg-[#1a0533] overflow-hidden border border-white/5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${battleResults.right_pct}%` }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    className="h-full bg-gradient-to-r from-[#b87333] to-orange-500"
                                />
                            </div>
                            <div className="text-center mt-1 text-sm text-[#f3e8ff]/70">
                                {battleResults.right_pct}%
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: 50 }}
                        animate={{ opacity: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, y: 50, x: 50 }}
                        className="fixed bottom-6 right-6 z-50"
                    >
                        <div className="bg-gradient-to-r from-[#1a0533] to-[#2d0a52] border border-primary/50 text-[#f3e8ff] px-6 py-4 rounded-xl shadow-xl shadow-primary/20 font-bold flex items-center gap-3 backdrop-blur-md">
                            <span className="text-2xl">✨</span>
                            <div>
                                <div>{toastMessage}</div>
                                {battleResults && (
                                    <div className="text-xs text-[#f3e8ff]/60 mt-1">
                                        Следующая битва через 3 сек...
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
