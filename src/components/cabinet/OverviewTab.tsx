'use client';

import { useState, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { CabinetStats, CabinetTopPrompt, MyUpload, UserMe } from '@/types';
import {
  Sparkles,
  Gift,
  Copy,
  Heart,
  FileText,
  Clock,
  CheckCircle,
  Bookmark,
  Share2,
  User,
  Loader2,
  Camera,
  Swords,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { getImageUrl } from '@/lib/images';

interface OverviewTabProps {
  user: UserMe & { avatar_url?: string; can_claim_bonus: boolean };
  stats: CabinetStats;
  topPrompt: CabinetTopPrompt | null;
  /** Данные my-uploads из родителя (единый запрос на кабинет). */
  myUploads: MyUpload[];
  onBonusClaimed: (newTokens: number) => void;
  /** После успешной загрузки аватара обновить стейт кабинета и шапки. */
  onAvatarUpdated?: (avatarUrl: string) => void;
}

const statCards = [
  { key: 'saved_count', label: 'Сохранено', icon: Bookmark, color: 'text-blue-400', bgColor: 'bg-blue-400/10' },
  { key: 'submitted_count', label: 'Отправлено', icon: FileText, color: 'text-purple-400', bgColor: 'bg-purple-400/10' },
  { key: 'approved_count', label: 'Одобрено', icon: CheckCircle, color: 'text-green-400', bgColor: 'bg-green-400/10' },
  { key: 'pending_count', label: 'В ожидании', icon: Clock, color: 'text-yellow-400', bgColor: 'bg-yellow-400/10' },
];

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
}

export function OverviewTab({
  user,
  stats,
  topPrompt,
  myUploads,
  onBonusClaimed,
  onAvatarUpdated,
}: OverviewTabProps) {
  const [claimingBonus, setClaimingBonus] = useState(false);
  const [bonusMessage, setBonusMessage] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const mediaPublicArts = useMemo(
    () =>
      myUploads.filter(
        (p) =>
          (p.media_type === 'image' || p.media_type === 'video') &&
          (p.moderation_status === 'approved' || p.moderation_status === 'published'),
      ),
    [myUploads],
  );

  const totalBattleWins = useMemo(
    () => mediaPublicArts.reduce((s, p) => s + (p.battle_wins ?? 0), 0),
    [mediaPublicArts],
  );

  const totalBattleVotes = useMemo(
    () => mediaPublicArts.reduce((s, p) => s + (p.battle_total_votes ?? 0), 0),
    [mediaPublicArts],
  );

  const topGloryArts = useMemo(() => {
    return [...mediaPublicArts]
      .sort((a, b) => {
        const eloDiff = (b.elo_rating ?? 0) - (a.elo_rating ?? 0);
        if (eloDiff !== 0) return eloDiff;
        return (b.win_percentage ?? 0) - (a.win_percentage ?? 0);
      })
      .slice(0, 3);
  }, [mediaPublicArts]);

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Выберите файл изображения (JPEG, PNG, WebP или GIF)');
      e.target.value = '';
      return;
    }
    setAvatarUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/cabinet/avatar', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = (await res.json()) as { detail?: string; avatar_url?: string };
      if (!res.ok) {
        const msg =
          typeof data.detail === 'string'
            ? data.detail
            : 'Не удалось загрузить аватар';
        toast.error(msg);
        return;
      }
      if (data.avatar_url) {
        onAvatarUpdated?.(data.avatar_url);
        toast.success('Аватар обновлён');
      }
    } catch {
      toast.error('Ошибка сети');
    } finally {
      setAvatarUploading(false);
      e.target.value = '';
    }
  };

  const handleClaimBonus = async () => {
    if (!user.can_claim_bonus || claimingBonus) return;

    setClaimingBonus(true);
    try {
      const res = await fetch('/api/auth/daily-bonus', { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        onBonusClaimed(data.tokens);
        setBonusMessage(data.message);
        toast.success(data.message);
      } else {
        setBonusMessage(data.detail || 'Ошибка получения бонуса');
        toast.error(data.detail || 'Ошибка получения бонуса');
      }
    } catch {
      setBonusMessage('Ошибка сети');
      toast.error('Ошибка сети');
    } finally {
      setClaimingBonus(false);
    }
  };

  const handleShareProfile = async () => {
    const shareUrl = `${window.location.origin}/u/${user.username}`;
    const shareData = {
      title: `Портфолио ${user.username}`,
      text: `Коллекция визуальных промптов на MagikBook`,
      url: shareUrl,
    };
    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Ссылка на профиль скопирована');
      }
    } catch {
      /* отмена */
    }
  };

  const handleShareTopPrompt = async () => {
    if (!topPrompt) return;

    const shareUrl = `${window.location.origin}/prompt/${topPrompt.id}`;
    const shareData = {
      title: topPrompt.title,
      text: `✨ Мой лучший промпт: ${topPrompt.title} — ${topPrompt.likes_count} лайков!`,
      url: shareUrl,
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Ссылка скопирована!');
      }
    } catch {
      // User cancelled
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile & Tokens Section */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-1 rounded-2xl border border-primary/30 bg-card/60 p-6 flex flex-col items-center text-center">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleAvatarFile}
          />
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-primary to-copper flex items-center justify-center ring-2 ring-primary/20">
              {user.avatar_url ? (
                <Image
                  src={getImageUrl(user.avatar_url)}
                  alt=""
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                  unoptimized
                />
              ) : (
                <User size={48} className="text-white" />
              )}
            </div>
            <button
              type="button"
              disabled={avatarUploading}
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 bg-card text-primary shadow-lg hover:bg-primary/20 transition-colors disabled:opacity-50"
              title="Загрузить аватар"
            >
              {avatarUploading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Camera size={16} />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={avatarUploading}
            className="mb-2 text-xs text-copper hover:text-copper/80 underline-offset-2 hover:underline disabled:opacity-50"
          >
            {avatarUploading ? 'Загрузка…' : 'Сменить фото'}
          </button>

          <h2 className="text-xl font-bold text-foreground mb-1">{user.username}</h2>
          <p className="text-sm text-muted-foreground mb-3">{user.email}</p>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-4 w-full">
            <Link
              href={`/u/${user.username}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-medium hover:bg-primary/10 transition-colors"
            >
              <ExternalLink size={14} />
              Публичный профиль
            </Link>
            <button
              type="button"
              onClick={() => void handleShareProfile()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-copper/40 text-copper text-xs font-medium hover:bg-copper/10 transition-colors"
            >
              <Share2 size={14} />
              Поделиться
            </button>
          </div>

          <div className="w-full rounded-xl bg-background border border-primary/20 p-4">
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Магическая энергия</p>
            <div className="flex items-center justify-center gap-2 text-2xl font-bold text-primary">
              <Sparkles size={24} />
              {user.tokens}
            </div>
          </div>
        </div>

        {/* Daily Bonus & Stats */}
        <div className="md:col-span-2 space-y-6">
          {/* Daily Bonus Card */}
          <div className="rounded-2xl border-2 border-copper/50 bg-gradient-to-br from-card to-secondary/50 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-copper/20 rounded-full blur-[64px]" />

            <div className="relative flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-copper/20 flex items-center justify-center">
                  <Gift size={24} className="text-copper" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Ежедневный бонус</h3>
                  <p className="text-sm text-copper">Получай +5 маны каждый день</p>
                </div>
              </div>

              <button
                onClick={handleClaimBonus}
                disabled={!user.can_claim_bonus || claimingBonus}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                  user.can_claim_bonus
                    ? 'bg-copper hover:bg-copper/90 text-white'
                    : 'bg-primary/20 text-primary/50 cursor-not-allowed'
                }`}
              >
                {claimingBonus ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : user.can_claim_bonus ? (
                  'Получить'
                ) : (
                  'Получено'
                )}
              </button>
            </div>

            {bonusMessage && (
              <p className="mt-3 text-sm text-primary">{bonusMessage}</p>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {statCards.map((card, index) => {
              const value = stats[card.key as keyof CabinetStats];
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-xl border border-primary/20 bg-card/40 p-4 text-center"
                >
                  <div className={`w-10 h-10 rounded-lg ${card.bgColor} flex items-center justify-center mx-auto mb-2`}>
                    <Icon size={20} className={card.color} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{formatNumber(value as number)}</p>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Total Likes & Copies */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-primary/20 bg-card/40 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center">
            <Heart size={24} className="text-red-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{formatNumber(stats.total_likes)}</p>
            <p className="text-sm text-muted-foreground">Всего лайков на ваших промптах</p>
          </div>
        </div>

        <div className="rounded-xl border border-primary/20 bg-card/40 p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
            <Copy size={24} className="text-green-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{formatNumber(stats.total_copies)}</p>
            <p className="text-sm text-muted-foreground">Всего копий ваших промптов</p>
          </div>
        </div>
      </div>

      {/* Top Prompt Widget */}
      {topPrompt && (
        <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-secondary/50 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles size={20} className="text-copper" />
              <h3 className="text-lg font-bold text-foreground">Лучший промпт</h3>
            </div>
            <button
              type="button"
              onClick={() => void handleShareTopPrompt()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-500/30 text-green-400 text-sm hover:bg-green-500/10 transition-all"
            >
              <Share2 size={14} />
              <span>Поделиться</span>
            </button>
          </div>

          <Link href={`/prompt/${topPrompt.id}`} className="block group">
            <div className="rounded-xl bg-background/60 border border-primary/20 p-4 hover:border-primary/40 transition-all">
              <h4 className="text-foreground font-medium mb-3 group-hover:text-primary transition-colors">
                {topPrompt.title}
              </h4>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1 text-red-400">
                  <Heart size={14} />
                  {topPrompt.likes_count}
                </span>
                <span className="flex items-center gap-1 text-green-400">
                  <Copy size={14} />
                  {topPrompt.copies}
                </span>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Battle glory — агрегаты из my-uploads */}
      <div className="rounded-2xl border border-primary/30 bg-card/50 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Swords size={22} className="text-amber-400" />
          <h3 className="text-lg font-bold text-foreground">Битвы и рейтинг</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Победы и голоса по вашим опубликованным артам в битвах визуализаций.
        </p>
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="text-2xl font-bold text-foreground">{totalBattleWins}</p>
            <p className="text-xs text-muted-foreground">Побед в битвах</p>
          </div>
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-2xl font-bold text-foreground">{totalBattleVotes}</p>
            <p className="text-xs text-muted-foreground">Всего голосов (участий)</p>
          </div>
        </div>
        {topGloryArts.length > 0 ? (
          <div>
            <p className="text-sm font-medium text-foreground mb-3">Топ артов по ELO</p>
            <div className="grid grid-cols-3 gap-3">
              {topGloryArts.map((p) => (
                <Link key={p.id} href={`/prompt/${p.id}`} className="group block">
                  <div className="aspect-square rounded-lg overflow-hidden border border-primary/25 bg-background mb-1">
                    {p.preview_url ? (
                      <Image
                        src={getImageUrl(p.preview_url)}
                        alt=""
                        width={120}
                        height={120}
                        className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground p-1 text-center">
                        {p.title.slice(0, 24)}
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-center text-muted-foreground truncate">
                    ELO {p.elo_rating ?? '—'}
                    {p.battle_total_votes ? ` · ${p.win_percentage ?? 0}%` : ''}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Когда одобрят ваши изображения или видео, здесь появится статистика битв.
          </p>
        )}
      </div>

      {/* Referral Section (preserved from original) */}
      <div className="rounded-2xl border-2 border-copper/50 bg-gradient-to-br from-card to-secondary/50 p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-copper/20 rounded-full blur-[64px]" />

        <div className="relative">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-copper/20 rounded-xl flex items-center justify-center">
              <Gift size={24} className="text-copper" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">Пригласи друга</h3>
              <p className="text-copper">Получите ману вместе!</p>
            </div>
          </div>

          <p className="text-foreground/80 mb-6">
            Поделись этой ссылкой с другом. Как только он зарегистрируется, ты получишь{' '}
            <strong className="text-primary">+50 энергии</strong>, а твой друг{' '}
            <strong className="text-primary">+15 энергии</strong> для генерации промптов.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 bg-background border border-border/50 rounded-xl p-3 flex items-center overflow-hidden">
              <span className="text-foreground/50 truncate select-all text-sm">
                {typeof window !== 'undefined'
                  ? `${window.location.origin}/?ref=${user.referral_code}`
                  : `https://magikbook.app/?ref=${user.referral_code}`}
              </span>
            </div>
            <CopyReferralButton referralCode={user.referral_code} />
          </div>
        </div>
      </div>
    </div>
  );
}

function CopyReferralButton({ referralCode }: { referralCode?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!referralCode) return;
    const link = `${window.location.origin}/?ref=${referralCode}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Ссылка скопирована!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
        copied
          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
          : 'bg-copper hover:bg-copper/90 text-white'
      }`}
    >
      <Copy size={18} />
      {copied ? 'Скопировано!' : 'Копировать'}
    </button>
  );
}
