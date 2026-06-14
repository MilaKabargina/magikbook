'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { MyUpload } from '@/types';
import { getCategoryBySlug } from '@/lib/categories';
import {
  FileText,
  Heart,
  Copy,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Plus,
  ArrowRight,
  Share2,
  Swords,
  Sparkles,
  Shuffle,
} from 'lucide-react';
import { toast } from 'sonner';

interface MyPromptsTabProps {
  uploads: MyUpload[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}

const statusConfig = {
  pending: {
    label: 'На модерации',
    icon: Clock,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
    borderColor: 'border-yellow-400/30',
  },
  approved: {
    label: 'Одобрено',
    icon: CheckCircle,
    color: 'text-green-400',
    bgColor: 'bg-green-400/10',
    borderColor: 'border-green-400/30',
  },
  rejected: {
    label: 'Отклонено',
    icon: XCircle,
    color: 'text-red-400',
    bgColor: 'bg-red-400/10',
    borderColor: 'border-red-400/30',
  },
  published: {
    label: 'Опубликован',
    icon: CheckCircle,
    color: 'text-purple-400',
    bgColor: 'bg-purple-400/10',
    borderColor: 'border-purple-400/30',
  },
};

const ELO_BADGE_MIN = 1220;

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Сегодня';
  if (diffDays === 1) return 'Вчера';
  if (diffDays < 7) return `${diffDays} дня назад`;

  const months = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function isMediaArt(p: MyUpload): boolean {
  return p.media_type === 'image' || p.media_type === 'video';
}

export function MyPromptsTab({ uploads, loading, error, onRetry }: MyPromptsTabProps) {
  const prompts = uploads;
  const [filter, setFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected' | 'published' | 'arts'
  >('all');

  const sharePrompt = async (e: React.MouseEvent, prompt: MyUpload) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/prompt/${prompt.id}`;
    const shareData = {
      title: prompt.title,
      text: `Смотри промпт: ${prompt.title}`,
      url: shareUrl,
    };
    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Ссылка на промпт скопирована');
      }
    } catch {
      /* отмена или ошибка шаринга */
    }
  };

  const filteredPrompts =
    filter === 'all'
      ? prompts
      : filter === 'arts'
        ? prompts.filter(isMediaArt)
        : prompts.filter((p) => p.moderation_status === filter);

  const filterButtons = [
    { key: 'all' as const, label: 'Все', count: prompts.length },
    { key: 'arts' as const, label: 'Арты', count: prompts.filter(isMediaArt).length },
    { key: 'pending' as const, label: 'На модерации', count: prompts.filter((p) => p.moderation_status === 'pending').length },
    { key: 'approved' as const, label: 'Одобрены', count: prompts.filter((p) => p.moderation_status === 'approved').length },
    { key: 'published' as const, label: 'Опубликованы', count: prompts.filter((p) => p.moderation_status === 'published').length },
    { key: 'rejected' as const, label: 'Отклонены', count: prompts.filter((p) => p.moderation_status === 'rejected').length },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={48} className="animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-4">
        <p className="text-red-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
        >
          Повторить
        </button>
      </div>
    );
  }

  if (prompts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full" />
          <div className="relative w-32 h-32 bg-card border border-primary/30 rounded-full flex items-center justify-center shadow-2xl shadow-primary/20">
            <FileText size={48} className="text-foreground/50" />
          </div>
        </div>

        <h3 className="text-3xl font-cinzel font-bold text-foreground mb-4">
          Нет промптов
        </h3>
        <p className="text-lg text-foreground/70 mb-8 max-w-md">
          Вы ещё не отправляли промпты. Создайте свой первый промпт и поделитесь им с сообществом!
        </p>

        <Link
          href="/submit"
          className="px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all"
        >
          <Plus size={18} />
          Добавить промпт
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            type="button"
            onClick={() => setFilter(btn.key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === btn.key
                ? 'bg-primary/20 text-primary border border-primary/50'
                : 'bg-card/60 text-foreground/70 border border-primary/20 hover:border-primary/40'
            }`}
          >
            {btn.label}
            <span className="ml-1.5 text-xs opacity-60">({btn.count})</span>
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filteredPrompts.map((prompt, index) => {
          const status = statusConfig[prompt.moderation_status];
          const StatusIcon = status.icon;
          const category = prompt.category ? getCategoryBySlug(prompt.category) : null;
          const media = isMediaArt(prompt);
          const elo = prompt.elo_rating ?? 1200;
          const wins = prompt.battle_wins ?? 0;
          const totalVotes = prompt.battle_total_votes ?? 0;
          const winPct = prompt.win_percentage ?? 0;

          return (
            <motion.div
              key={prompt.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-2xl border border-primary/30 bg-card/60 p-5 hover:border-primary/60 transition-all h-full flex flex-col"
            >
              <div className="flex items-start justify-between mb-3 gap-2">
                {category && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-copper/20 text-copper text-xs">
                    <span>{category.emoji}</span>
                    <span className="truncate max-w-[120px]">{category.title}</span>
                  </div>
                )}
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full shrink-0 ${status.bgColor} border ${status.borderColor}`}>
                  <StatusIcon size={12} className={status.color} />
                  <span className={`text-xs font-medium ${status.color}`}>{status.label}</span>
                </div>
              </div>

              <Link href={`/prompt/${prompt.id}`} className="group block flex-1">
                <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {prompt.title}
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  {formatDate(prompt.created_at)}
                </p>
              </Link>

              {media && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {elo >= ELO_BADGE_MIN && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 text-xs border border-violet-500/30">
                      <Sparkles size={12} />
                      ELO {elo}
                    </span>
                  )}
                  {totalVotes > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-200 text-xs border border-amber-500/25">
                      <Swords size={12} />
                      {wins} / {totalVotes} в битвах
                    </span>
                  )}
                  {winPct > 60 && totalVotes > 0 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs border border-emerald-500/30">
                      {winPct}% побед
                    </span>
                  )}
                  {(prompt.remixes ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-300 text-xs border border-pink-500/25">
                      <Shuffle size={12} />
                      {prompt.remixes} ремикс
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 mt-auto pt-2 border-t border-primary/15">
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-red-400">
                    <Heart size={14} />
                    {prompt.likes_count || 0}
                  </span>
                  <span className="flex items-center gap-1 text-green-400">
                    <Copy size={14} />
                    {prompt.copies || 0}
                  </span>
                  {prompt.preview_url && (
                    <span className="flex items-center gap-1 text-blue-400 text-xs">
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                      Медиа
                    </span>
                  )}
                </div>
                {media && (
                  <button
                    type="button"
                    onClick={(e) => void sharePrompt(e, prompt)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-medium hover:bg-primary/10 transition-colors"
                  >
                    <Share2 size={14} />
                    Поделиться
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredPrompts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-foreground/50">Нет промптов с выбранным фильтром</p>
        </div>
      )}
    </div>
  );
}
