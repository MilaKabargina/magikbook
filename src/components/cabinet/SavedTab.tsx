'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Prompt, CabinetStats } from '@/types';
import { getCategoryBySlug } from '@/lib/categories';
import { getSessionToken } from '@/lib/session';
import {
  BookOpen,
  Trash2,
  Heart,
  Copy,
  Loader2,
  BookDashed,
  Wand2,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

interface SavedTabProps {
  onStatsUpdate?: (stats: Partial<CabinetStats>) => void;
}

interface GrimoireResponse {
  prompts: Prompt[];
  total: number;
  skip: number;
  limit: number;
}

export function SavedTab({ onStatsUpdate }: SavedTabProps) {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchGrimoire = async () => {
      try {
        const response = await fetch('/api/grimoire', {
          credentials: 'include',
          headers: {
            'X-Session-Token': getSessionToken(),
          },
        });

        const data: GrimoireResponse & { detail?: string } = await response.json().catch(
          () => ({}),
        );

        if (!response.ok) {
          throw new Error(
            typeof data.detail === 'string' ? data.detail : 'Не удалось загрузить Гримуар',
          );
        }
        setPrompts(data.prompts || []);

        // Update stats if callback provided
        if (onStatsUpdate) {
          onStatsUpdate({ saved_count: data.total || data.prompts?.length || 0 });
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      } finally {
        setLoading(false);
      }
    };

    fetchGrimoire();
  }, [onStatsUpdate]);

  const handleRemove = async (promptId: string) => {
    if (removingId) return;

    setRemovingId(promptId);
    try {
      const res = await fetch(`/api/grimoire/${promptId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'X-Session-Token': getSessionToken(),
        },
      });

      if (res.ok) {
        setPrompts(prev => prev.filter(p => p.id !== promptId));
        toast.success('Удалено из Гримуара');

        // Update stats
        if (onStatsUpdate) {
          onStatsUpdate({ saved_count: prompts.length - 1 });
        }
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.detail || 'Не удалось удалить');
      }
    } catch {
      toast.error('Ошибка сети');
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={48} className="animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (prompts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full" />
          <div className="relative w-32 h-32 bg-[#1a0533] border border-primary/30 rounded-full flex items-center justify-center shadow-2xl shadow-primary/20">
            <BookDashed size={48} className="text-[#f3e8ff]/50" />
            <Sparkles size={24} className="text-primary absolute -bottom-2 -left-2 animate-pulse" />
          </div>
        </div>

        <h3 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">
          Гримуар пуст
        </h3>
        <p className="text-lg text-[#f3e8ff]/70 mb-8 max-w-md">
          Сохраняйте промпты, которые вам понравились, чтобы они всегда были под рукой!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/feed"
            className="px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all"
          >
            <Wand2 size={18} />
            В Ленту Магии
          </Link>
          <Link
            href="/"
            className="px-6 py-3 rounded-lg border border-primary/40 bg-[#1a0533] hover:bg-[#2d0a52] text-[#f3e8ff] font-bold flex items-center justify-center transition-all"
          >
            На главную
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Всего сохранено: <span className="text-[#f3e8ff] font-medium">{prompts.length}</span>
        </p>
      </div>

      {/* Saved Prompts Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {prompts.map((prompt, index) => {
          const category = getCategoryBySlug(prompt.category);

          return (
            <motion.div
              key={prompt.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group relative rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-5 hover:border-primary/60 transition-all"
            >
              {/* Remove Button */}
              <button
                onClick={() => handleRemove(prompt.id)}
                disabled={removingId === prompt.id}
                className="absolute top-3 right-3 p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all disabled:opacity-50 z-10"
                title="Удалить из Гримуара"
              >
                {removingId === prompt.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>

              {/* Category Badge */}
              {category && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-xs mb-3">
                  <span>{category.emoji}</span>
                  <span>{category.title}</span>
                </div>
              )}

              {/* Title */}
              <Link href={`/prompt/${prompt.id}`}>
                <h3 className="text-lg font-bold text-[#f3e8ff] mb-2 group-hover:text-primary transition-colors line-clamp-2 pr-10">
                  {prompt.title}
                </h3>
              </Link>

              {/* Preview Text */}
              <p className="text-sm text-[#f3e8ff]/60 line-clamp-3 mb-4">
                {prompt.prompt_text}
              </p>

              {/* Stats & Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-sm">
                  <span className="flex items-center gap-1 text-red-400">
                    <Heart size={14} />
                    {prompt.likes_count || 0}
                  </span>
                  <span className="flex items-center gap-1 text-green-400">
                    <Copy size={14} />
                    {prompt.copies || 0}
                  </span>
                </div>

                <Link
                  href={`/prompt/${prompt.id}`}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                >
                  <span>Открыть</span>
                  <ExternalLink size={12} />
                </Link>
              </div>

              {/* Preview Image (if available) */}
              {prompt.preview_url && (
                <div className="mt-4 relative aspect-video rounded-lg overflow-hidden border border-primary/20">
                  <img
                    src={prompt.preview_url}
                    alt={prompt.title}
                    className="object-cover w-full h-full"
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
