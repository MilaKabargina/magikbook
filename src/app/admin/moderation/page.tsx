'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Check, X, Sparkles, AlertTriangle, RefreshCw, Send, ExternalLink } from 'lucide-react';
import { getImageUrl } from '@/lib/images';
import { VkIdPublishTokenWidget } from '@/components/VkIdPublishTokenWidget';

interface ModerationItem {
  id: string;
  title: string;
  prompt_text: string;
  media_type: 'text' | 'image' | 'video';
  preview_url?: string | null;
  file_path?: string | null;
  category: string;
  ai_model?: string | null;
  author_id: string;
  created_at: string;
  moderation_status: 'pending' | 'approved' | 'rejected' | 'published';
  vk_post_url?: string | null;
  telegram_message_url?: string | null;
}

type CardResult = {
  success: boolean;
  vk?: string | null;
  telegram?: string | null;
  errors?: string[];
  message?: string;
};

/** Превью: внешний preview_url или защищённый /api/moderation/files/{basename} (cookie). */
function moderationPreviewSrc(item: ModerationItem): string | null {
  if (item.preview_url) {
    return getImageUrl(item.preview_url);
  }
  if (!item.file_path) {
    return null;
  }
  const base = item.file_path.split(/[/\\]/).pop();
  if (!base) {
    return null;
  }
  return `/api/moderation/files/${encodeURIComponent(base)}`;
}

export default function ModerationPage() {
  const router = useRouter();
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [cardResults, setCardResults] = useState<Record<string, CardResult>>({});
  const [filter, setFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected' | 'published'
  >('pending');

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/moderation?moderation_status=${filter}`, {
        credentials: 'include',
      });
      if (res.status === 403) {
        setError('Доступ только для администраторов');
        setItems([]);
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to fetch');
      }
      const data = await res.json();
      const prompts = (data.prompts || []) as ModerationItem[];
      setItems(
        prompts.map((p) => ({
          ...p,
          author_id: p.author_id ?? (p as unknown as { user_id?: string }).user_id ?? '',
          moderation_status: p.moderation_status as ModerationItem['moderation_status'],
        })),
      );
      setCardResults({});
    } catch {
      setError('Не удалось загрузить материалы для модерации');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) {
          router.replace('/?login=true&callbackUrl=/admin/moderation');
          return;
        }
        const me = await res.json();
        if (cancelled) return;
        if (!me.is_admin) {
          setIsAdmin(false);
          setAuthChecked(true);
          setError('Доступ только для администраторов');
          setLoading(false);
          return;
        }
        setIsAdmin(true);
        setAuthChecked(true);
      } catch {
        if (!cancelled) {
          setError('Не удалось проверить права');
          setAuthChecked(true);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!authChecked || !isAdmin) return;
    void fetchItems();
  }, [authChecked, isAdmin, fetchItems]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/moderation/${id}/approve`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await res.json().catch(() => null)) as {
        detail?: string;
        errors?: string[] | null;
        publishing_results?: { vk?: unknown; telegram?: unknown };
        prompt?: { preview_url?: string | null; vk_post_url?: string | null; telegram_message_url?: string | null };
        message?: string;
      } | null;

      if (!res.ok) {
        setCardResults((prev) => ({
          ...prev,
          [id]: { success: false, errors: [data?.detail || 'Ошибка при одобрении'] },
        }));
        return;
      }

      const vkUrl = (data?.prompt?.vk_post_url as string | null | undefined) ?? null;
      const tgUrl = (data?.prompt?.telegram_message_url as string | null | undefined) ?? null;
      const errors = data?.errors?.length ? data.errors : undefined;

      setCardResults((prev) => ({
        ...prev,
        [id]: {
          success: true,
          vk: vkUrl,
          telegram: tgUrl,
          errors,
          message: data?.message || 'Одобрено',
        },
      }));
      await fetchItems();
    } catch {
      setCardResults((prev) => ({
        ...prev,
        [id]: { success: false, errors: ['Ошибка соединения при одобрении'] },
      }));
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/moderation/${id}/reject`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null) as { detail?: string } | null;
        setCardResults((prev) => ({
          ...prev,
          [id]: { success: false, errors: [d?.detail || 'Ошибка при отклонении'] },
        }));
        return;
      }
      await fetchItems();
    } catch {
      setCardResults((prev) => ({
        ...prev,
        [id]: { success: false, errors: ['Ошибка соединения при отклонении'] },
      }));
    } finally {
      setActionLoading(null);
    }
  };

  const handleManualVkPublish = async (id: string) => {
    setActionLoading(`vk-${id}`);
    try {
      const res = await fetch('/api/publish/vk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ prompt_id: id }),
      });
      const data = await res.json().catch(() => null) as { detail?: string; result?: { post_url?: string } } | null;
      if (!res.ok) {
        setCardResults((prev) => ({
          ...prev,
          [id]: { ...prev[id], success: false, errors: [data?.detail || 'Ошибка при публикации в VK'] },
        }));
        return;
      }
      const vkUrl = data?.result?.post_url ?? null;
      setCardResults((prev) => ({
        ...prev,
        [id]: { ...prev[id], success: true, vk: vkUrl, message: 'Опубликовано в VK вручную' },
      }));
      await fetchItems();
    } catch {
      setCardResults((prev) => ({
        ...prev,
        [id]: { ...prev[id], success: false, errors: ['Ошибка при ручной публикации в VK'] },
      }));
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs">
            На модерации
          </span>
        );
      case 'approved':
        return (
          <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
            Одобрено
          </span>
        );
      case 'published':
        return (
          <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs">
            Опубликовано
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
            Отклонено
          </span>
        );
      default:
        return null;
    }
  };

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'text': return '📝';
      case 'image': return '🖼️';
      case 'video': return '🎬';
      default: return '📄';
    }
  };

  if (authChecked && !isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <AlertTriangle className="mx-auto mb-4 text-amber-400" size={48} />
          <h1 className="text-2xl font-cinzel text-foreground mb-2">Нет доступа</h1>
          <p className="text-foreground/60 mb-6">{error || 'Нужны права администратора'}</p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="px-6 py-2 rounded-lg bg-primary text-white"
          >
            На главную
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-cinzel font-bold text-foreground flex items-center gap-3">
              <Sparkles className="text-primary" />
              Панель модерации
            </h1>
            <p className="text-foreground/60 mt-2">
              Проверка и одобрение пользовательского контента
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchItems()}
              className="p-2 rounded-lg bg-card hover:bg-secondary border border-primary/30 transition-colors"
              aria-label="Обновить список"
            >
              <RefreshCw size={20} className="text-primary" />
            </button>
          </div>
        </div>

        <VkIdPublishTokenWidget />

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'В списке', value: items.length, color: 'text-foreground' },
            {
              label: 'На модерации',
              value: items.filter((i) => i.moderation_status === 'pending').length,
              color: 'text-yellow-400',
            },
            {
              label: 'Одобрено',
              value: items.filter((i) => i.moderation_status === 'approved').length,
              color: 'text-green-400',
            },
            {
              label: 'Опубликовано',
              value: items.filter((i) => i.moderation_status === 'published').length,
              color: 'text-purple-300',
            },
            {
              label: 'Отклонено',
              value: items.filter((i) => i.moderation_status === 'rejected').length,
              color: 'text-red-400',
            },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-xl bg-card border border-primary/20">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-foreground/60">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          {(
            [
              { key: 'pending', label: 'На модерации' },
              { key: 'approved', label: 'Одобрено' },
              { key: 'published', label: 'Опубликовано' },
              { key: 'rejected', label: 'Отклонено' },
              { key: 'all', label: 'Все' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                filter === tab.key
                  ? 'bg-primary text-white'
                  : 'bg-card text-foreground/70 hover:text-foreground border border-primary/30'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && isAdmin && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} />
              {error}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        )}

        {!loading && !error && items.length === 0 && isAdmin && (
          <div className="text-center py-20 bg-card/50 rounded-2xl border border-primary/20">
            <Sparkles size={48} className="mx-auto mb-4 text-foreground/30" />
            <h3 className="text-xl font-cinzel text-foreground mb-2">Нет материалов</h3>
            <p className="text-foreground/60">
              {filter === 'pending'
                ? 'Все материалы проверены! Новые появятся здесь.'
                : 'Нет материалов в этой категории.'}
            </p>
          </div>
        )}

        {!loading && items.length > 0 && isAdmin && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => {
              const result = cardResults[item.id];
              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-card border border-primary/20 overflow-hidden hover:border-primary/40 transition-all flex flex-col"
                >
                  {item.media_type !== 'text' && moderationPreviewSrc(item) ? (
                    <div className="relative aspect-video bg-background shrink-0">
                      {item.media_type === 'image' ? (
                        // eslint-disable-next-line @next/next/no-img-element -- same-origin cookie auth for moderation files
                        <img
                          src={moderationPreviewSrc(item)!}
                          alt={item.title}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <video
                          src={moderationPreviewSrc(item)!}
                          className="h-full w-full object-cover"
                          controls
                        />
                      )}
                    </div>
                  ) : null}

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{getMediaIcon(item.media_type)}</span>
                        <h3 className="font-bold text-foreground line-clamp-1">{item.title}</h3>
                      </div>
                      {getStatusBadge(item.moderation_status)}
                    </div>

                    <div className="text-xs text-foreground/50 mb-3">
                      <span>автор: {item.author_id?.slice(0, 8) ?? '—'}…</span>
                      <span className="mx-2">•</span>
                      <span>{new Date(item.created_at).toLocaleDateString('ru-RU')}</span>
                      {item.ai_model ? (
                        <>
                          <span className="mx-2">•</span>
                          <span className="text-primary">{item.ai_model}</span>
                        </>
                      ) : null}
                    </div>

                    <p className="text-xs text-foreground/70 line-clamp-3 mb-4 font-mono">
                      {item.prompt_text}
                    </p>

                    {/* Кнопки действий */}
                    {item.moderation_status === 'pending' && (
                      <div className="flex gap-2 mt-auto">
                        <button
                          type="button"
                          onClick={() => void handleApprove(item.id)}
                          disabled={actionLoading === item.id}
                          className="flex-1 py-2 px-3 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 font-medium text-sm transition-all flex items-center justify-center gap-1"
                        >
                          {actionLoading === item.id ? (
                            <div className="w-4 h-4 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                          ) : (
                            <>
                              <Check size={16} />
                              Одобрить
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleReject(item.id)}
                          disabled={actionLoading === item.id}
                          className="flex-1 py-2 px-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium text-sm transition-all flex items-center justify-center gap-1"
                        >
                          {actionLoading === item.id ? (
                            <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                          ) : (
                            <>
                              <X size={16} />
                              Отклонить
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Ручная публикация в VK для published без vk_post_url */}
                    {item.moderation_status === 'published' && !item.vk_post_url && item.media_type !== 'text' && (
                      <button
                        type="button"
                        onClick={() => void handleManualVkPublish(item.id)}
                        disabled={actionLoading === `vk-${item.id}`}
                        className="mt-auto py-2 px-3 rounded-lg bg-[#0077FF]/20 hover:bg-[#0077FF]/30 text-[#3DA5FF] font-medium text-sm transition-all flex items-center justify-center gap-1.5"
                      >
                        {actionLoading === `vk-${item.id}` ? (
                          <div className="w-4 h-4 border-2 border-[#3DA5FF]/30 border-t-[#3DA5FF] rounded-full animate-spin" />
                        ) : (
                          <>
                            <Send size={15} />
                            Опубликовать в VK вручную
                          </>
                        )}
                      </button>
                    )}

                    {/* VK ссылка если есть */}
                    {(item.vk_post_url || result?.vk) && (
                      <a
                        href={(item.vk_post_url || result?.vk)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 flex items-center gap-1.5 text-xs text-[#3DA5FF] hover:underline"
                      >
                        <ExternalLink size={12} />
                        Пост в VK
                      </a>
                    )}

                    {/* Inline результат операции */}
                    {result && (
                      <div className={`mt-3 p-2.5 rounded-lg text-xs ${result.success ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {result.message && <p className="font-medium mb-1">{result.message}</p>}
                        {result.errors?.map((e, i) => (
                          <p key={i} className="opacity-80">{e}</p>
                        ))}
                      </div>
                    )}

                    {item.moderation_status === 'rejected' && (
                      <div className="mt-auto text-center py-2 text-red-400 text-sm">Отклонено</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
