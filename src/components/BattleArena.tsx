'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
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

const NEXT_BATTLE_DELAY = 30;
const RING_R = 28;
const RING_C = 2 * Math.PI * RING_R;
const BATTLE_HINT_LS_KEY = 'magikbook_battle_tap_hint_dismissed';

function VsBadge() {
    return (
        <div
            className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-[#b87333]
                flex items-center justify-center text-white font-black text-sm
                shadow-lg shadow-primary/40 border-2 border-white/20"
        >
            VS
        </div>
    );
}

export function BattleArena({ initialPair }: BattleArenaProps) {
    const [battleVote, setBattleVote] = useState<'left' | 'right' | null>(null);
    const [battlePair, setBattlePair] = useState<BattlePrompt[]>(initialPair);
    const [battleResults, setBattleResults] = useState<BattleResults | null>(null);
    const [toastMessage, setToastMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [showBattleHints, setShowBattleHints] = useState(true);
    const isVotingRef = useRef(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const gradientId = useId().replace(/:/g, '');

    useEffect(() => {
        try {
            if (typeof window !== 'undefined' && window.localStorage.getItem(BATTLE_HINT_LS_KEY) === '1') {
                setShowBattleHints(false);
            }
        } catch {
            /* ignore */
        }
    }, []);

    const fetchNewPair = useCallback(async () => {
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
    }, []);

    const clearCountdownInterval = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const startCountdown = useCallback(() => {
        clearCountdownInterval();
        setCountdown(NEXT_BATTLE_DELAY);
        let remaining = NEXT_BATTLE_DELAY;
        intervalRef.current = setInterval(() => {
            remaining -= 1;
            setCountdown(remaining);
            if (remaining <= 0) {
                clearCountdownInterval();
                setCountdown(null);
                setToastMessage('');
                fetchNewPair();
                isVotingRef.current = false;
            }
        }, 1000);
    }, [clearCountdownInterval, fetchNewPair]);

    const handleSkipCountdown = useCallback(() => {
        clearCountdownInterval();
        setCountdown(null);
        setToastMessage('');
        fetchNewPair();
        isVotingRef.current = false;
    }, [clearCountdownInterval, fetchNewPair]);

    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (battlePair.length < 2) {
            fetchNewPair();
        }
    }, [battlePair.length, fetchNewPair]);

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
                try {
                    window.localStorage.setItem(BATTLE_HINT_LS_KEY, '1');
                } catch {
                    /* ignore */
                }
                setShowBattleHints(false);

                if (voteData.left_pct !== undefined && voteData.right_pct !== undefined) {
                    setBattleResults({
                        left_pct: voteData.left_pct,
                        right_pct: voteData.right_pct,
                        total_votes: voteData.total_votes || 0,
                    });
                }
                startCountdown();
            } else if (voteRes.status === 409) {
                setToastMessage('Вы уже голосовали в этой битве! ⚠️');
                try {
                    window.localStorage.setItem(BATTLE_HINT_LS_KEY, '1');
                } catch {
                    /* ignore */
                }
                setShowBattleHints(false);
                const voteData = await voteRes.json().catch(() => ({}));
                if (voteData.left_pct !== undefined) {
                    setBattleResults({
                        left_pct: voteData.left_pct,
                        right_pct: voteData.right_pct,
                        total_votes: voteData.total_votes || 0,
                    });
                }
                startCountdown();
            } else if (voteRes.status === 401) {
                setToastMessage('Требуется авторизация! 🔒');
                setTimeout(() => {
                    setToastMessage('');
                    setBattleVote(null);
                    isVotingRef.current = false;
                }, 3000);
            } else {
                setToastMessage('Не удалось отправить голос 😢');
                setTimeout(() => {
                    setToastMessage('');
                    setBattleVote(null);
                    isVotingRef.current = false;
                }, 3000);
            }
        } catch (error) {
            console.error('Failed to save vote:', error);
            setToastMessage('Ошибка при голосовании 😢');
            setTimeout(() => {
                setToastMessage('');
                setBattleVote(null);
                isVotingRef.current = false;
            }, 2000);
        }
    }, [battlePair, battleVote, isLoading, startCountdown]);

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

            <div className="relative mb-6">
                <div className="flex flex-col md:grid md:grid-cols-2 md:gap-4 gap-0">
                    {battlePair.map((prompt, index) => {
                        const side = index === 0 ? 'left' : 'right';
                        const isVoted = battleVote === side;
                        const isOtherVoted = battleVote && battleVote !== side;
                        const hasVoted = !!battleVote;
                        const showRating = hasVoted && battleResults;

                        const card = (
                            <motion.div
                                key={prompt.id}
                                initial={{ opacity: 0, x: index === 0 ? -20 : 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                onClick={() => !hasVoted && handleBattleVote(side)}
                                className={`relative w-full rounded-2xl overflow-hidden cursor-pointer group transition-all ${
                                    isVoted
                                        ? 'ring-4 ring-primary shadow-xl shadow-primary/30'
                                        : isOtherVoted
                                        ? 'opacity-40 grayscale'
                                        : 'hover:ring-2 hover:ring-primary/50 hover:shadow-lg'
                                }`}
                            >
                                <div className="relative aspect-square w-full">
                                    <Image
                                        src={getImageUrl(prompt.preview_url)}
                                        alt={prompt.title}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                    />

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

                                    {!hasVoted && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            whileHover={{ scale: 1.1 }}
                                            className="absolute bottom-3 right-3 z-10 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Heart size={24} className="text-white" />
                                        </motion.div>
                                    )}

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

                        if (index === 0) {
                            return (
                                <div key={prompt.id} className="contents">
                                    {card}
                                    {!battleVote && showBattleHints && (
                                        <p className="md:hidden text-center text-xs text-[#f3e8ff]/50 mt-2 mb-1 px-2">
                                            Нажми, чтобы выбрать
                                        </p>
                                    )}
                                </div>
                            );
                        }

                        return (
                            <div key={prompt.id} className="contents">
                                <div className="flex md:hidden items-center justify-center py-2 shrink-0">
                                    <VsBadge />
                                </div>
                                {card}
                                {!battleVote && showBattleHints && (
                                    <p className="md:hidden text-center text-xs text-[#f3e8ff]/50 mt-2 mb-1 px-2">
                                        Нажми, чтобы выбрать
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
                <div
                    className="pointer-events-none absolute inset-0 hidden md:flex items-center justify-center z-10"
                    aria-hidden
                >
                    <VsBadge />
                </div>
            </div>

            {countdown !== null && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6"
                >
                    <div className="relative w-16 h-16 shrink-0">
                        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden>
                            <circle
                                cx="32"
                                cy="32"
                                r={RING_R}
                                fill="none"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth="4"
                            />
                            <circle
                                cx="32"
                                cy="32"
                                r={RING_R}
                                fill="none"
                                stroke={`url(#${gradientId})`}
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={`${RING_C}`}
                                strokeDashoffset={RING_C * (1 - countdown / NEXT_BATTLE_DELAY)}
                                style={{ transition: 'stroke-dashoffset 1s linear' }}
                            />
                            <defs>
                                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#8b5cf6" />
                                    <stop offset="100%" stopColor="#b87333" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-[#f3e8ff] font-bold text-lg font-cinzel">
                            {countdown}
                        </span>
                    </div>

                    <div className="text-center sm:text-left">
                        <p className="text-[#f3e8ff]/80 text-sm font-bold">Следующая битва</p>
                        <p className="text-[#f3e8ff]/40 text-xs">через {countdown} сек</p>
                    </div>

                    <motion.button
                        type="button"
                        onClick={handleSkipCountdown}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2 rounded-full border border-primary/40 hover:border-primary text-[#f3e8ff]/70 hover:text-[#f3e8ff] text-sm transition-all"
                    >
                        Пропустить →
                    </motion.button>
                </motion.div>
            )}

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
                                    transition={{ duration: 0.8, ease: 'easeOut' }}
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
                                    transition={{ duration: 0.8, ease: 'easeOut' }}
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
                                {countdown !== null && (
                                    <div className="text-xs text-[#f3e8ff]/60 mt-1 font-normal font-cinzel">
                                        Следующая битва через {countdown} сек...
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
