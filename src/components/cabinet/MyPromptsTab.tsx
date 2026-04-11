'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { MyUpload, CabinetStats } from '@/types';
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
} from 'lucide-react';

interface MyPromptsTabProps {
  onStatsUpdate?: (stats: Partial<CabinetStats>) => void;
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

export function MyPromptsTab({ onStatsUpdate }: MyPromptsTabProps) {
  const [prompts, setPrompts] = useState<MyUpload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'published'>('all');

  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const res = await fetch('/api/prompts/my-uploads', {
          credentials: 'include',
        });
        const data: { prompts?: MyUpload[]; total?: number; detail?: string } =
          await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(
            typeof data.detail === 'string' ? data.detail : 'Не удалось загрузить промпты',
          );
        }
        setPrompts(data.prompts || []);

        // Update stats if callback provided
        if (onStatsUpdate && data.prompts) {
          const approved = data.prompts.filter((p: MyUpload) => p.moderation_status === 'approved').length;
          const pending = data.prompts.filter((p: MyUpload) => p.moderation_status === 'pending').length;
          const rejected = data.prompts.filter((p: MyUpload) => p.moderation_status === 'rejected').length;
          const published = data.prompts.filter((p: MyUpload) => p.moderation_status === 'published').length;
          const totalLikes = data.prompts.reduce((sum: number, p: MyUpload) => sum + (p.likes_count || 0), 0);
          const totalCopies = data.prompts.reduce((sum: number, p: MyUpload) => sum + (p.copies || 0), 0);

          onStatsUpdate({
            submitted_count: data.prompts.length,
            approved_count: approved + published,
            pending_count: pending,
            rejected_count: rejected,
            total_likes: totalLikes,
            total_copies: totalCopies,
          });
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      } finally {
        setLoading(false);
      }
    };

    fetchPrompts();
  }, [onStatsUpdate]);

  const filteredPrompts = filter === 'all'
    ? prompts
    : prompts.filter(p => p.moderation_status === filter);

  const filterButtons = [
    { key: 'all', label: 'Все', count: prompts.length },
    { key: 'pending', label: 'На модерации', count: prompts.filter(p => p.moderation_status === 'pending').length },
    { key: 'approved', label: 'Одобрены', count: prompts.filter(p => p.moderation_status === 'approved').length },
    { key: 'published', label: 'Опубликованы', count: prompts.filter(p => p.moderation_status === 'published').length },
    { key: 'rejected', label: 'Отклонены', count: prompts.filter(p => p.moderation_status === 'rejected').length },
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
            <FileText size={48} className="text-[#f3e8ff]/50" />
          </div>
        </div>

        <h3 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">
          Нет промптов
        </h3>
        <p className="text-lg text-[#f3e8ff]/70 mb-8 max-w-md">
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
      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            onClick={() => setFilter(btn.key as typeof filter)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === btn.key
                ? 'bg-primary/20 text-primary border border-primary/50'
                : 'bg-[#1a0533]/60 text-[#f3e8ff]/70 border border-primary/20 hover:border-primary/40'
            }`}
          >
            {btn.label}
            <span className="ml-1.5 text-xs opacity-60">({btn.count})</span>
          </button>
        ))}
      </div>

      {/* Prompts Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredPrompts.map((prompt, index) => {
          const status = statusConfig[prompt.moderation_status];
          const StatusIcon = status.icon;
          const category = prompt.category ? getCategoryBySlug(prompt.category) : null;

          return (
            <motion.div
              key={prompt.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link href={`/prompt/${prompt.id}`}>
                <div className="group rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-5 hover:border-primary/60 transition-all h-full">
                  {/* Header with status */}
                  <div className="flex items-start justify-between mb-3">
                    {category && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-xs">
                        <span>{category.emoji}</span>
                        <span className="truncate max-w-[120px]">{category.title}</span>
                      </div>
                    )}
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${status.bgColor} border ${status.borderColor}`}>
                      <StatusIcon size={12} className={status.color} />
                      <span className={`text-xs font-medium ${status.color}`}>{status.label}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-[#f3e8ff] mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {prompt.title}
                  </h3>

                  {/* Date */}
                  <p className="text-xs text-muted-foreground mb-4">
                    {formatDate(prompt.created_at)}
                  </p>

                  {/* Stats */}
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
                      <span className="flex items-center gap-1 text-blue-400">
                        <span className="w-2 h-2 rounded-full bg-blue-400" />
                        Медиа
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {filteredPrompts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-[#f3e8ff]/50">Нет промптов с выбранным статусом</p>
        </div>
      )}
    </div>
  );
}
