'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Copy, Shuffle, Sparkles } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/categories';
import { getFeedPreviewUrl, isFeedBrainPlaceholder, isVideoFeedPlaceholder } from '@/lib/images';
import Link from 'next/link';
import { FeedMediaPreview } from '@/components/FeedMediaPreview';
import { getVkVideoEmbedFields } from '@/lib/vkVideo';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { getSessionToken } from '@/lib/session';
import { getToken } from '@/lib/auth';
import { PromptSyntxCta } from '@/components/PromptSyntxCta';

export default function ModalClient({ item }: { item: any }) {
    const router = useRouter();
    const pathname = usePathname();
    const [copied, setCopied] = useState(false);
    const [saved, setSaved] = useState(false);
    const [varValues, setVarValues] = useState<Record<string, string>>({});
    /** Дозагрузка с того же хоста (rewrite → API): актуальные preview_url и т.д. */
    const [prompt, setPrompt] = useState(item);

    useEffect(() => {
        setPrompt(item);
    }, [item]);

    useEffect(() => {
        const id = item?.id;
        if (!id) return;
        let cancelled = false;
        fetch(`/api/prompts/${id}`, { credentials: 'include' })
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (data && !cancelled) {
                    setPrompt((prev: any) => ({ ...prev, ...data }));
                }
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [item?.id]);

    const mediaType = prompt.media_type || 'image';
    const rawPreview = prompt.previewUrl ?? prompt.preview_url;
    const rawResult = prompt.result_image_url ?? prompt.resultImageUrl;

    const showImage =
        mediaType !== 'text' ||
        !!(rawPreview && String(rawPreview).trim()) ||
        !!(rawResult && String(rawResult).trim()) ||
        mediaType === 'text';

    const [imgSrc, setImgSrc] = useState(() =>
        getFeedPreviewUrl(rawPreview, mediaType, rawResult, 'viewer'),
    );

    useEffect(() => {
        setImgSrc(getFeedPreviewUrl(rawPreview, mediaType, rawResult, 'viewer'));
    }, [rawPreview, mediaType, rawResult]);

    const useBottomCrop =
        isFeedBrainPlaceholder(imgSrc) ||
        (mediaType === 'video' && isVideoFeedPlaceholder(imgSrc));
    const vkEmbed = getVkVideoEmbedFields(prompt);

    const category = getCategoryBySlug(prompt.category);

    // Variable extraction
    const variables = Array.from(new Set([
        ...(prompt.variables || []),
        ...((prompt.promptText || prompt.prompt_text || '').match(/\{([^}]+)\}/g) || []).map((m: string) => m.slice(1, -1))
    ]));

    const rawText = prompt.promptText || prompt.prompt_text || '';
    const processedText = rawText.replace(/\{([^}]+)\}/g, (match: string, v: string) => {
        return varValues[v] || match;
    });

    const handleCopy = async () => {
        await navigator.clipboard.writeText(processedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        try {
            await fetch(`/api/prompts/${prompt.id}/copy-count`, {
                method: 'POST',
                headers: { 'X-Session-Token': getSessionToken() },
            });
        } catch { /* non-critical */ }
    };

    const closeModal = () => {
        router.back();
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={closeModal}
        >
            <motion.div
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full md:max-w-3xl md:mx-4 max-h-[90vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-[#0d0118] border-t-2 md:border-2 border-primary/50 glow-purple flex flex-col"
            >
                <button
                    onClick={closeModal}
                    className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-colors md:hidden"
                >
                    ✕
                </button>

                {/* Image: full frame in modal; плейсхолдер при битом URL или image без файла */}
                {showImage ? (
                    <div className="relative w-full min-h-[min(28vh,320px)] flex justify-center items-center bg-black/40 md:rounded-t-2xl shrink-0 overflow-hidden">
                        <FeedMediaPreview
                            variant="intrinsic"
                            src={imgSrc}
                            mediaType={mediaType}
                            alt={prompt.title}
                            presentation="full"
                            mediaClassName={`w-full h-auto max-h-[min(52vh,720px)] ${
                                useBottomCrop ? 'object-contain object-bottom' : 'object-contain'
                            }`}
                            sizes="(max-width: 768px) 100vw, 900px"
                            videoLoop
                            vkVideoOwnerId={vkEmbed.ownerId}
                            vkVideoId={vkEmbed.videoId}
                            vkVideoHash={vkEmbed.hash}
                        />
                    </div>
                ) : null}

                {/* Content */}
                <div className="p-6 overflow-y-auto flex flex-col items-center text-center">
                    {/* Category badges */}
                    <div className="flex flex-wrap gap-2 mb-4 justify-center w-full">
                        {category && (
                            <span className="px-3 py-1 rounded-full bg-[#b87333]/20 text-sm text-[#b87333] border border-[#b87333]/30">
                                {category.emoji} {category.title}
                            </span>
                        )}
                    </div>

                    <h2 className="text-2xl font-cinzel font-bold text-[#f3e8ff] mb-4 w-full">{prompt.title}</h2>

                    <div className="flex items-center justify-center gap-2 mb-3 w-full">
                        <Sparkles size={18} className="text-primary" />
                        <span className="font-bold text-[#f3e8ff]">Промпт:</span>
                    </div>

                    {/* Prompt text */}
                    <div className="relative mb-6 w-full">
                        <pre className="p-4 rounded-xl bg-[#1a0533] border-l-4 border-primary text-[#f3e8ff]/90 font-mono text-sm leading-relaxed whitespace-pre-wrap overflow-x-auto text-left">
                            {processedText}
                        </pre>
                    </div>

                    {/* Variables Input UI */}
                    {variables.length > 0 && (
                        <div className="mb-6 p-4 rounded-xl bg-[#b87333]/10 border border-[#b87333]/30 space-y-3 w-full text-left">
                            <p className="text-sm text-[#b87333] font-bold">Настрой переменные:</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {variables.map((v) => (
                                    <div key={v} className="flex flex-col gap-1">
                                        <label className="text-xs text-[#b87333]/80 font-mono uppercase">{v}</label>
                                        <input
                                            type="text"
                                            placeholder={`{${v}}`}
                                            value={varValues[v] || ''}
                                            onChange={(e) => setVarValues(prev => ({ ...prev, [v]: e.target.value }))}
                                            className="w-full bg-[#0d0118] border border-[#b87333]/40 rounded-lg px-3 py-2 text-sm text-[#f3e8ff] focus:border-[#b87333] outline-none"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3 mb-4 mt-auto justify-center w-full">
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

                        <Link
                            href={`/my-prompt?remix=${prompt.id}`}
                            onClick={(e) => {
                                e.preventDefault();
                                window.location.assign(`/my-prompt?remix=${prompt.id}`);
                            }}
                            className="flex-1 md:flex-none py-3 px-6 rounded-lg bg-white/10 hover:bg-white/20 text-[#f3e8ff] font-bold text-sm transition-all flex items-center justify-center gap-2 border border-border/50"
                        >
                            <Shuffle size={16} />
                            <span>Использовать как ремикс</span>
                        </Link>

                        <button
                            onClick={async (e) => {
                                e.preventDefault();
                                if (saved) return;
                                try {
                                    const token = getToken();
                                    const res = await fetch('/api/grimoire', {
                                        method: 'POST',
                                        credentials: 'include',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            ...(token ? { Authorization: `Bearer ${token}` } : {}),
                                            'X-Session-Token': getSessionToken(),
                                        },
                                        body: JSON.stringify({ prompt_id: prompt.id }),
                                    });
                                    if (res.status === 401) {
                                        router.push(
                                            `/?login=true&callbackUrl=${encodeURIComponent(pathname)}`,
                                        );
                                        return;
                                    }
                                    if (res.ok) {
                                        setSaved(true);
                                        toast.success('Сохранено в Гримуар!');
                                    } else {
                                        const data = await res.json().catch(() => ({}));
                                        toast.error(
                                            typeof data.detail === 'string'
                                                ? data.detail
                                                : 'Не удалось сохранить',
                                        );
                                    }
                                } catch {
                                    toast.error('Ошибка сохранения');
                                }
                            }}
                            className={`flex-1 md:flex-none py-3 px-6 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 border ${saved
                                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                : 'bg-[#3b1f6b] hover:bg-[#4b2f7b] text-[#f3e8ff] border-primary/30'
                                }`}
                        >
                            <span>{saved ? '✓' : '⭐'}</span>
                            <span>{saved ? 'Сохранено!' : 'В Гримуар'}</span>
                        </button>

                        <PromptSyntxCta variant="actionRow" promptText={processedText} />
                    </div>

                    <Link
                        href={`/prompt/${prompt.id}`}
                        onClick={(e) => {
                            e.preventDefault();
                            window.location.assign(`/prompt/${prompt.id}`);
                        }}
                        className="block text-center text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                        Открыть на отдельной странице →
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
