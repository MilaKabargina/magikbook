'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import {
  getFeedPreviewUrl,
  isFeedBrainPlaceholder,
  TEXT_PROMPT_FEED_PLACEHOLDER,
} from '@/lib/images';
import { Crown, Heart, Maximize2, Users } from 'lucide-react';
import { getSessionToken } from '@/lib/session';
import { Lightbox } from '@/components/Lightbox';
import { PromptSyntxCta } from '@/components/PromptSyntxCta';

interface BattlePrompt {
    id: string;
    title: string;
    prompt_text: string;
    preview_url: string | null;
    category: string;
}

function BattleFighterImage({
    previewUrl,
    title,
    onOpenLightbox,
}: {
    previewUrl: string | null;
    title: string;
    onOpenLightbox: (src: string) => void;
}) {
    const [imgSrc, setImgSrc] = useState(() => getFeedPreviewUrl(previewUrl, 'image'));

    useEffect(() => {
        setImgSrc(getFeedPreviewUrl(previewUrl, 'image'));
    }, [previewUrl]);

    const bottomBrain = isFeedBrainPlaceholder(imgSrc);

    return (
        <>
            <div className="relative w-full h-full min-h-[min(40vh,400px)] md:min-h-[min(46vh,500px)] overflow-hidden">
                <Image
                    src={imgSrc}
                    alt={title}
                    fill
                    unoptimized
                    onError={() => setImgSrc(TEXT_PROMPT_FEED_PLACEHOLDER)}
                    className={`transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.08] object-contain ${
                        bottomBrain ? 'object-bottom' : 'object-center'
                    }`}
                    sizes="(max-width: 768px) 100vw, 50vw"
                />
            </div>
            <button
                type="button"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenLightbox(imgSrc);
                }}
                className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 p-2 rounded-lg bg-black/55 text-white border border-white/20 hover:bg-black/75"
                title="Открыть полностью"
                aria-label="Открыть изображение полностью"
            >
                <Maximize2 size={18} />
            </button>
        </>
    );
}

interface BattleResults {
    /** Проценты и счётчики уже привязаны к левой/правой карточке на экране. */
    left_pct: number;
    right_pct: number;
    total_votes: number;
    left_participations: number;
    right_participations: number;
}

interface VoteApiPayload {
    left_pct?: number;
    right_pct?: number;
    total_votes?: number;
    winner?: { id?: string; votes?: number; new_elo?: number };
    loser?: { id?: string; votes?: number; new_elo?: number };
    detail?: string;
}

function mapVoteApiToBattleResults(data: VoteApiPayload, votedSide: 'left' | 'right'): BattleResults | null {
    if (data.left_pct === undefined || data.right_pct === undefined) return null;
    const pickedLeft = votedSide === 'left';
    const wv = typeof data.winner?.votes === 'number' ? data.winner.votes : 0;
    const lv = typeof data.loser?.votes === 'number' ? data.loser.votes : 0;
    return {
        left_pct: pickedLeft ? data.left_pct : data.right_pct,
        right_pct: pickedLeft ? data.right_pct : data.left_pct,
        total_votes: data.total_votes ?? 0,
        left_participations: pickedLeft ? wv : lv,
        right_participations: pickedLeft ? lv : wv,
    };
}

interface BattleArenaProps {
    initialPair: BattlePrompt[];
}

const NEXT_BATTLE_DELAY = 30;
const IDLE_PAIR_REFRESH_MS = 30_000;
const RING_R = 28;
const RING_C = 2 * Math.PI * RING_R;
const BATTLE_HINT_LS_KEY = 'magikbook_battle_tap_hint_dismissed';

type CountdownPhase = 'idle' | 'next_pair' | 'rate_limit';

/** VS или вертикальные шкалы результатов между бойцами. */
function ArenaBetweenFighters({
    showResults,
    results,
    battleVote,
}: {
    showResults: boolean;
    results: BattleResults | null;
    battleVote: 'left' | 'right' | null;
}) {
    if (showResults && results && battleVote) {
        return (
            <>
                <div className="flex md:hidden flex-col gap-3 py-4 px-4 shrink-0 bg-gradient-to-b from-background to-background border-y border-amber-500/15">
                    <div className="flex justify-center gap-6">
                        {(['left', 'right'] as const).map((side) => {
                            const isLeft = side === 'left';
                            const pct = isLeft ? results.left_pct : results.right_pct;
                            const part = isLeft ? results.left_participations : results.right_participations;
                            const won = battleVote === side;
                            return (
                                <div key={side} className="flex flex-col items-center gap-2 w-[42%]">
                                    <div className="flex items-center gap-1 min-h-[18px]">
                                        {won ? <Crown size={16} className="text-amber-400 shrink-0" /> : null}
                                        <span
                                            className={`text-[10px] text-center leading-tight ${won ? 'text-amber-200/90' : 'text-foreground/45'}`}
                                        >
                                            {part} в битвах
                                        </span>
                                    </div>
                                    <div className="w-full h-2.5 rounded-full bg-card overflow-hidden border border-border/60 dark:border-white/10">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${pct}%` }}
                                            transition={{ duration: 0.85, ease: 'easeOut' }}
                                            className={`h-full rounded-full ${
                                                won
                                                    ? 'bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-500 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                                                    : 'bg-gradient-to-r from-primary to-purple-500 opacity-70'
                                            }`}
                                        />
                                    </div>
                                    <span
                                        className={`text-sm font-black font-cinzel tabular-nums ${won ? 'text-amber-400' : 'text-foreground/55'}`}
                                    >
                                        {pct}%
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="hidden md:flex w-16 lg:w-20 shrink-0 items-stretch justify-center gap-2 px-2 py-6 bg-gradient-to-b from-background/95 to-background border-x border-amber-500/20">
                    {(['left', 'right'] as const).map((side) => {
                        const isLeft = side === 'left';
                        const pct = isLeft ? results.left_pct : results.right_pct;
                        const part = isLeft ? results.left_participations : results.right_participations;
                        const won = battleVote === side;
                        return (
                            <div
                                key={side}
                                className="flex flex-col items-center gap-2 flex-1 max-w-[3rem] min-h-[min(42vh,400px)]"
                            >
                                <span
                                    className={`text-[9px] text-center leading-tight px-0.5 ${won ? 'text-amber-200/85' : 'text-foreground/40'}`}
                                >
                                    {part}
                                    <br />
                                    <span className="opacity-70">битв</span>
                                </span>
                                {won ? <Crown size={18} className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" /> : <span className="h-[18px]" />}
                                <div className="flex-1 w-full flex items-end justify-center min-h-[100px] max-h-[min(32vh,280px)]">
                                    <div className="w-3 sm:w-3.5 h-full max-h-[min(32vh,280px)] rounded-full bg-card border border-border/60 dark:border-white/10 overflow-hidden flex flex-col justify-end">
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${pct}%` }}
                                            transition={{ duration: 0.85, ease: 'easeOut' }}
                                            className={`w-full rounded-full min-h-[8px] ${
                                                won
                                                    ? 'bg-gradient-to-t from-amber-600 via-yellow-400 to-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.55)]'
                                                    : 'bg-gradient-to-t from-primary/90 to-purple-400/80 opacity-75'
                                            }`}
                                        />
                                    </div>
                                </div>
                                <span
                                    className={`text-xs font-black font-cinzel tabular-nums ${won ? 'text-amber-400' : 'text-foreground/55'}`}
                                >
                                    {pct}%
                                </span>
                            </div>
                        );
                    })}
                </div>
            </>
        );
    }

    return (
        <>
            <div className="flex md:hidden items-center justify-center py-3 px-4 relative shrink-0" aria-hidden>
                <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
                <div className="relative z-10 px-6 py-1.5 rounded-full bg-background border border-primary/40 text-xs font-black tracking-[0.35em] text-foreground shadow-md shadow-primary/15">
                    VS
                </div>
            </div>
            <div
                className="hidden md:flex w-12 lg:w-14 shrink-0 flex-col items-center justify-center relative bg-background/80 border-x border-border/40 dark:border-white/[0.06]"
                aria-hidden
            >
                <div className="absolute inset-y-6 left-1/2 -translate-x-1/2 w-[3px] rounded-full bg-gradient-to-b from-transparent via-primary/80 to-transparent shadow-[0_0_12px_rgba(167,139,246,0.5)]" />
                <div className="relative z-10 flex flex-col items-center gap-0.5 py-4 px-2 rounded-xl bg-background/95 border border-primary/35 shadow-lg shadow-primary/20">
                    <span className="font-black text-[11px] leading-none text-foreground tracking-[0.2em]">V</span>
                    <span className="font-black text-[11px] leading-none text-copper tracking-[0.2em]">S</span>
                </div>
            </div>
        </>
    );
}

export function BattleArena({ initialPair }: BattleArenaProps) {
    const [battleVote, setBattleVote] = useState<'left' | 'right' | null>(null);
    const [battlePair, setBattlePair] = useState<BattlePrompt[]>(initialPair);
    const [battleResults, setBattleResults] = useState<BattleResults | null>(null);
    const [toastMessage, setToastMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [countdownPhase, setCountdownPhase] = useState<CountdownPhase>('idle');
    const [countdownTotal, setCountdownTotal] = useState(NEXT_BATTLE_DELAY);
    const [lightboxSide, setLightboxSide] = useState<'left' | 'right' | null>(null);
    const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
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
                setLightboxSide(null);
                setLightboxSrc(null);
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

    const startNextPairCountdown = useCallback(() => {
        clearCountdownInterval();
        setCountdownPhase('next_pair');
        setCountdownTotal(NEXT_BATTLE_DELAY);
        setCountdown(NEXT_BATTLE_DELAY);
        let remaining = NEXT_BATTLE_DELAY;
        intervalRef.current = setInterval(() => {
            remaining -= 1;
            setCountdown(remaining);
            if (remaining <= 0) {
                clearCountdownInterval();
                setCountdown(null);
                setCountdownPhase('idle');
                setToastMessage('');
                fetchNewPair();
                isVotingRef.current = false;
            }
        }, 1000);
    }, [clearCountdownInterval, fetchNewPair]);

    const startRateLimitCountdown = useCallback(
        (seconds: number) => {
            clearCountdownInterval();
            isVotingRef.current = false;
            const total = Math.max(1, Math.min(120, seconds));
            setCountdownPhase('rate_limit');
            setCountdownTotal(total);
            setCountdown(total);
            let remaining = total;
            intervalRef.current = setInterval(() => {
                remaining -= 1;
                setCountdown(remaining);
                if (remaining <= 0) {
                    clearCountdownInterval();
                    setCountdown(null);
                    setCountdownPhase('idle');
                    setToastMessage('');
                    isVotingRef.current = false;
                }
            }, 1000);
        },
        [clearCountdownInterval],
    );

    const handleSkipCountdown = useCallback(() => {
        if (countdownPhase !== 'next_pair') return;
        clearCountdownInterval();
        setCountdown(null);
        setCountdownPhase('idle');
        setToastMessage('');
        fetchNewPair();
        isVotingRef.current = false;
    }, [clearCountdownInterval, countdownPhase, fetchNewPair]);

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

    useEffect(() => {
        const id = window.setInterval(() => {
            if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
            if (countdown !== null) return;
            if (battleVote) return;
            if (isLoading) return;
            void fetchNewPair();
        }, IDLE_PAIR_REFRESH_MS);
        return () => clearInterval(id);
    }, [countdown, battleVote, isLoading, fetchNewPair]);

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
                body: JSON.stringify({
                    winner_id: winnerId,
                    loser_id: loserId,
                    session_token: sessionToken,
                }),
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

                const mapped = mapVoteApiToBattleResults(voteData as VoteApiPayload, side);
                if (mapped) setBattleResults(mapped);
                startNextPairCountdown();
            } else if (voteRes.status === 409) {
                setToastMessage('Вы уже голосовали в этой битве! ⚠️');
                try {
                    window.localStorage.setItem(BATTLE_HINT_LS_KEY, '1');
                } catch {
                    /* ignore */
                }
                setShowBattleHints(false);
                const voteData = await voteRes.json().catch(() => ({}));
                const mapped409 = mapVoteApiToBattleResults(voteData as VoteApiPayload, side);
                if (mapped409) setBattleResults(mapped409);
                startNextPairCountdown();
            } else if (voteRes.status === 429) {
                const ra = voteRes.headers.get('Retry-After');
                const sec = ra ? parseInt(ra, 10) : NEXT_BATTLE_DELAY;
                setBattleVote(null);
                setToastMessage('Слишком часто — подождите перед следующим голосом.');
                startRateLimitCountdown(Number.isFinite(sec) ? sec : NEXT_BATTLE_DELAY);
            } else if (voteRes.status === 401) {
                setToastMessage('Требуется авторизация! 🔒');
                setTimeout(() => {
                    setToastMessage('');
                    setBattleVote(null);
                    isVotingRef.current = false;
                }, 3000);
            } else {
                const errBody = await voteRes.json().catch(() => ({}));
                const detail =
                    typeof (errBody as { detail?: unknown }).detail === 'string'
                        ? (errBody as { detail: string }).detail
                        : 'Не удалось отправить голос 😢';
                setToastMessage(detail);
                setTimeout(() => {
                    setToastMessage('');
                    setBattleVote(null);
                    isVotingRef.current = false;
                }, 4000);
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
    }, [battlePair, battleVote, isLoading, startNextPairCountdown, startRateLimitCountdown]);

    if (battlePair.length < 2 || isLoading) {
        return (
            <div className="max-w-6xl mx-auto px-1 sm:px-0">
                <div className="rounded-2xl border border-primary/20 bg-gradient-to-b from-primary/20/30 to-background overflow-hidden flex flex-col md:flex-row animate-pulse">
                    <div className="flex-1 min-h-[min(48vh,480px)] bg-gradient-to-br from-secondary/30 to-background/60" />
                    <div className="hidden md:block w-12 shrink-0 bg-background/60 border-x border-border/40 dark:border-white/5" />
                    <div className="flex-1 min-h-[min(48vh,480px)] bg-gradient-to-br from-secondary/30 to-background/60" />
                </div>
            </div>
        );
    }

    const renderFighter = (index: 0 | 1) => {
        const prompt = battlePair[index];
        const side = index === 0 ? 'left' : 'right';
        const isVoted = battleVote === side;
        const isOtherVoted = battleVote && battleVote !== side;
        const hasVoted = !!battleVote;
        const showRating = hasVoted && battleResults;

        return (
            <div key={prompt.id} className="flex flex-col flex-1 min-w-0">
                <motion.div
                    initial={{ opacity: 0, x: index === 0 ? -24 : 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    onClick={() => !hasVoted && handleBattleVote(side)}
                    className={`relative flex-1 min-h-0 flex flex-col cursor-pointer group transition-all ${
                        isVoted
                            ? 'ring-2 md:ring-inset ring-primary shadow-[inset_0_0_0_2px_rgba(167,139,250,0.5)]'
                            : isOtherVoted
                              ? 'opacity-45 grayscale'
                              : 'hover:ring-1 md:hover:ring-inset hover:ring-primary/40'
                    }`}
                >
                    <div className="relative w-full flex-1 min-h-[min(42vh,440px)] md:min-h-[min(48vh,520px)] flex items-center justify-center p-2 sm:p-3 bg-gradient-to-b from-black/55 via-background to-background border-b border-border/30 dark:border-white/[0.06] md:border-b-0">
                        <BattleFighterImage
                            previewUrl={prompt.preview_url}
                            title={prompt.title}
                            onOpenLightbox={(src) => {
                                setLightboxSide(side);
                                setLightboxSrc(src);
                            }}
                        />

                        {isVoted && (
                            <div className="absolute bottom-0 left-0 right-0 z-[15] pointer-events-none flex flex-col items-center justify-end pb-3 pt-10 bg-gradient-to-t from-black/95 via-black/50 to-transparent">
                                <motion.div
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-2"
                                >
                                    <Crown className="w-5 h-5 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]" />
                                    <span className="font-cinzel font-black text-lg sm:text-xl tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                                        ПОБЕДИТЕЛЬ!
                                    </span>
                                </motion.div>
                            </div>
                        )}

                        {!hasVoted && (
                            <motion.div
                                initial={{ scale: 0 }}
                                whileHover={{ scale: 1.1 }}
                                className="absolute bottom-2 right-2 sm:bottom-3 sm:right-12 z-10 w-11 h-11 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-white/10"
                            >
                                <Heart size={22} className="text-white" />
                            </motion.div>
                        )}

                        {showRating && (
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className={`absolute z-10 px-3 py-1.5 rounded-full font-bold text-sm shadow-lg ${
                                    isVoted
                                        ? 'bottom-2 left-2 sm:bottom-3 sm:left-3 bg-gradient-to-r from-primary to-purple-600 text-white'
                                        : 'top-2 left-2 sm:top-3 sm:left-3 bg-white/90 text-card'
                                }`}
                            >
                                {side === 'left' ? battleResults!.left_pct : battleResults!.right_pct}%
                            </motion.div>
                        )}
                    </div>
                    <p className="px-3 py-2 text-center text-[11px] sm:text-xs text-foreground/45 line-clamp-2 bg-background/90 border-t border-border/40 dark:border-white/5 md:rounded-none">
                        {prompt.title}
                    </p>
                </motion.div>
                {!battleVote && showBattleHints && (
                    <p className="md:hidden text-center text-[11px] text-foreground/45 mt-1.5 mb-0.5 px-2">
                        Нажми на картинку, чтобы выбрать
                    </p>
                )}
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto px-1 sm:px-0">
            {battleResults && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-4 flex items-center justify-center gap-2 text-foreground/60"
                >
                    <Users size={18} />
                    <span className="text-sm">Всего голосов: <b className="text-primary">{battleResults.total_votes}</b></span>
                </motion.div>
            )}

            <div
                className="relative mb-6 rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/30/55 via-secondary/90 to-background shadow-[0_0_60px_-12px_rgba(184,115,51,0.25),0_0_48px_-16px_rgba(139,92,246,0.4),inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden ring-1 ring-amber-500/10"
            >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(167,139,246,0.18),transparent)] pointer-events-none" />
                <div className="relative flex flex-col md:flex-row md:items-stretch">
                    {renderFighter(0)}
                    <ArenaBetweenFighters
                        showResults={!!battleVote && !!battleResults}
                        results={battleResults}
                        battleVote={battleVote}
                    />
                    {renderFighter(1)}
                </div>
            </div>

            {battleVote && battleResults && battlePair.length >= 2 && (
                <div className="mb-6 rounded-2xl border border-copper/35 bg-gradient-to-br from-card/70 to-background/90 p-4 sm:p-5 shadow-lg shadow-primary/10">
                    <p className="text-sm text-foreground/80 mb-3 text-center sm:text-left">
                        Сгенерировать картинку в духе победителя — через партнёра SYNTX (не тратит токены MagikBook).
                    </p>
                    <PromptSyntxCta
                        variant="hero"
                        promptText={
                            battlePair[battleVote === 'left' ? 0 : 1].prompt_text?.trim() ||
                            battlePair[battleVote === 'left' ? 0 : 1].title
                        }
                    />
                </div>
            )}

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
                                strokeDashoffset={
                                    RING_C * (1 - countdown / Math.max(countdownTotal, 1))
                                }
                                style={{ transition: 'stroke-dashoffset 1s linear' }}
                            />
                            <defs>
                                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#8b5cf6" />
                                    <stop offset="100%" stopColor="#b87333" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-foreground font-bold text-lg font-cinzel">
                            {countdown}
                        </span>
                    </div>

                    <div className="text-center sm:text-left">
                        <p className="text-foreground/80 text-sm font-bold">
                            {countdownPhase === 'rate_limit'
                                ? 'Следующий голос'
                                : 'Следующая битва'}
                        </p>
                        <p className="text-foreground/40 text-xs">через {countdown} сек</p>
                    </div>

                    {countdownPhase === 'next_pair' && (
                        <motion.button
                            type="button"
                            onClick={handleSkipCountdown}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-4 py-2 rounded-full border border-primary/40 hover:border-primary text-foreground/70 hover:text-foreground text-sm transition-all"
                        >
                            Пропустить →
                        </motion.button>
                    )}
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
                        <div className="bg-gradient-to-r from-card to-secondary border border-primary/50 text-foreground px-6 py-4 rounded-xl shadow-xl shadow-primary/20 font-bold flex items-center gap-3 backdrop-blur-md">
                            <span className="text-2xl">✨</span>
                            <div>
                                <div>{toastMessage}</div>
                                {countdown !== null && (
                                    <div className="text-xs text-foreground/60 mt-1 font-normal font-cinzel">
                                        {countdownPhase === 'rate_limit'
                                            ? `Следующий голос через ${countdown} сек...`
                                            : `Следующая битва через ${countdown} сек...`}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {lightboxSide && battlePair.length >= 2 && lightboxSrc && (
                <Lightbox
                    isOpen
                    onClose={() => {
                        setLightboxSide(null);
                        setLightboxSrc(null);
                    }}
                    src={lightboxSrc}
                    alt={
                        lightboxSide === 'left' ? battlePair[0].title : battlePair[1].title
                    }
                    overlayClassName="z-[108]"
                />
            )}
        </div>
    );
}
