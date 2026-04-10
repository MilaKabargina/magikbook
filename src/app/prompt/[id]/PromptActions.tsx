'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Copy, BookOpen, Heart } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { PromptSyntxCta } from '@/components/PromptSyntxCta';

interface PromptActionsProps {
    promptId: string;
    promptText: string;
    promptTitle?: string;
    targetModels?: string[];
    initialLiked?: boolean;
    likesCount?: number;
}

export function PromptActions({
    promptId,
    promptText,
    promptTitle,
    targetModels,
    initialLiked = false,
    likesCount = 0,
}: PromptActionsProps) {
    const [copied, setCopied] = useState(false);
    const [saved, setSaved] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [liked, setLiked] = useState(initialLiked);
    const [likes, setLikes] = useState(likesCount);
    const [likeLoading, setLikeLoading] = useState(false);
    const [varValues, setVarValues] = useState<Record<string, string>>({});
    const router = useRouter();
    const pathname = usePathname();

    const variables = Array.from(new Set(
        (promptText.match(/\{([^}]+)\}/g) || []).map(m => m.slice(1, -1))
    ));

    const processedText = promptText.replace(/\{([^}]+)\}/g, (match, v) => {
        return varValues[v] || match;
    });

    const handleCopy = async () => {
        const hasUnfilled = variables.some(v => !varValues[v]);
        if (hasUnfilled) {
            toast.warning('Есть незаполненные переменные!', {
                description: 'Промпт скопирован, но не забудьте заполнить данные.'
            });
        }

        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(processedText);
            } else {
                throw new Error('Clipboard API unsupported');
            }
            setCopied(true);
            toast.success('Скопировано!');
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            const type = 'text/plain';
            const blob = new Blob([processedText], { type });
            const data = [new ClipboardItem({ [type]: blob })];
            navigator.clipboard.write(data).then(() => {
                setCopied(true);
                toast.success('Скопировано!');
                setTimeout(() => setCopied(false), 2000);
            }).catch(() => {
                toast.error('Не удалось скопировать. Пожалуйста, скопируйте вручную.');
            });
        }

        try {
            fetch(`/api/prompts/${promptId}/copy-count`, {
                method: 'POST',
                credentials: 'include',
            });
        } catch (err) { }
    };

    const handleLike = async () => {
        if (likeLoading) return;

        // Optimistic UI
        const newLiked = !liked;
        const newLikes = newLiked ? likes + 1 : Math.max(0, likes - 1);
        setLiked(newLiked);
        setLikes(newLikes);
        setLikeLoading(true);

        try {
            const res = await fetch(`/api/prompts/${promptId}/like`, {
                method: 'POST',
                credentials: 'include',
            });

            if (res.status === 401) {
                // Revert UI
                setLiked(!newLiked);
                setLikes(likes);
                router.push(`/?login=true&callbackUrl=${encodeURIComponent(pathname)}`);
                return;
            }

            if (!res.ok) {
                // Revert UI on error
                setLiked(!newLiked);
                setLikes(likes);
                toast.error('Не удалось поставить лайк');
            } else {
                const data = await res.json();
                setLikes(data.likes_count);
                toast.success(newLiked ? 'Добавлено в избранное!' : 'Удалено из избранного');
            }
        } catch {
            // Revert UI on error
            setLiked(!newLiked);
            setLikes(likes);
            toast.error('Ошибка сети');
        } finally {
            setLikeLoading(false);
        }
    };

    const handleSaveToGrimoire = async () => {
        if (saved) return;
        setSaveError('');
        try {
            const res = await fetch('/api/grimoire', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt_id: promptId }),
            });
            if (res.status === 401) {
                router.push(`/?login=true&callbackUrl=${encodeURIComponent(pathname)}`);
                return;
            }
            if (res.ok) {
                setSaved(true);
                toast.success('Сохранено в Гримуар!');
            } else {
                const data = await res.json().catch(() => ({}));
                setSaveError(data.detail || 'Не удалось сохранить');
            }
        } catch {
            setSaveError('Ошибка сети');
        }
    };

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/prompt/${promptId}`;
        const shareData = {
            title: promptTitle || 'MagikBook промпт',
            text: `✨ Готовый промпт ${targetModels?.length ? `для ${targetModels.join(', ')}` : ''}`,
            url: shareUrl,
        };
        try {
            if (navigator.share && navigator.canShare(shareData)) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareUrl);
                toast.success('Ссылка скопирована!');
            }
        } catch {}
    };

    return (
        <div className="mt-5 space-y-4 w-full">
            {variables.length > 0 && (
                <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 space-y-3">
                    <p className="text-sm text-primary font-bold">Настрой переменные:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {variables.map(v => (
                            <div key={v} className="flex flex-col gap-1">
                                <label className="text-xs text-primary/80 font-mono uppercase">{v}</label>
                                <input
                                    type="text"
                                    placeholder={`{${v}}`}
                                    value={varValues[v] || ''}
                                    onChange={(e) => setVarValues(prev => ({ ...prev, [v]: e.target.value }))}
                                    className="w-full bg-[#0d0118] border border-primary/40 rounded-lg px-3 py-2 text-sm text-[#f3e8ff] focus:border-primary outline-none"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <div className="flex flex-wrap gap-3 justify-center">
                <button
                    onClick={handleCopy}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${copied
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30'
                        }`}
                >
                    <Copy size={16} />
                    {copied ? 'Скопировано!' : 'Скопировать'}
                </button>
                <button
                    onClick={handleLike}
                    disabled={likeLoading}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${liked
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-[#3b1f6b] hover:bg-[#4b2f7b] text-[#f3e8ff] border border-primary/30'
                        }`}
                >
                    <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                    {likes}
                </button>
                <Link href={`/my-prompt?remix=${promptId}`} className="px-4 py-2 rounded-lg bg-primary text-white font-bold flex items-center gap-2">
                    Сделать ремикс
                </Link>
                <button
                    onClick={handleSaveToGrimoire}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${saved
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-[#3b1f6b] hover:bg-[#4b2f7b] text-[#f3e8ff] border border-primary/30'
                        }`}
                >
                    <BookOpen size={16} />
                    {saved ? '✓ Сохранено!' : 'В Гримуар'}
                </button>
                <PromptSyntxCta
                    variant="actionRow"
                    promptText={promptText}
                    className="!flex-none flex-initial w-full sm:w-auto min-w-0 shrink"
                />
                <button
                    onClick={handleShare}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-green-500/30 text-green-400 text-sm hover:bg-green-500/10 transition-all"
                >
                    <span>🔗</span>
                    <span>Поделиться</span>
                </button>
            </div>
            {saveError && (
                <p className="text-sm text-red-400">{saveError}</p>
            )}
        </div>
    );
}
