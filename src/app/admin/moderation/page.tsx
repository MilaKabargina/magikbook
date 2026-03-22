'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Check, X, Eye, Sparkles, AlertTriangle, RefreshCw } from 'lucide-react';
import { getImageUrl } from '@/lib/images';
import Image from 'next/image';

interface ModerationItem {
  id: string;
  title: string;
  prompt_text: string;
  media_type: 'text' | 'image' | 'video';
  preview_url?: string;
  category: string;
  ai_model?: string;
  user_id: string;
  username?: string;
  created_at: string;
  moderation_status: 'pending' | 'approved' | 'rejected';
}

export default function ModerationPage() {
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState<ModerationItem | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/moderation?status=${filter}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setItems(data.items || []);
    } catch (err) {
      setError('Не удалось загрузить материалы для модерации');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [filter]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/moderation/${id}/approve`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to approve');
      setItems(prev => prev.map(item =>
        item.id === id ? { ...item, moderation_status: 'approved' } : item
      ));
    } catch (err) {
      alert('Ошибка при одобрении');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/moderation/${id}/reject`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to reject');
      setItems(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      alert('Ошибка при отклонении');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs">На модерации</span>;
      case 'approved':
        return <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">Одобрено</span>;
      case 'rejected':
        return <span className="px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">Отклонено</span>;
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

  return (
    <div className="min-h-screen bg-[#0d0118]">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-cinzel font-bold text-[#f3e8ff] flex items-center gap-3">
              <Sparkles className="text-primary" />
              Панель модерации
            </h1>
            <p className="text-[#f3e8ff]/60 mt-2">
              Проверка и одобрение пользовательского контента
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchItems}
              className="p-2 rounded-lg bg-[#1a0533] hover:bg-[#2d0a52] border border-primary/30 transition-colors"
            >
              <RefreshCw size={20} className="text-primary" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Всего', value: items.length, color: 'text-[#f3e8ff]' },
            { label: 'На модерации', value: items.filter(i => i.moderation_status === 'pending').length, color: 'text-yellow-400' },
            { label: 'Одобрено', value: items.filter(i => i.moderation_status === 'approved').length, color: 'text-green-400' },
            { label: 'Отклонено', value: items.filter(i => i.moderation_status === 'rejected').length, color: 'text-red-400' },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-xl bg-[#1a0533] border border-primary/20">
              <p className="text-2xl font-bold {stat.color}">{stat.value}</p>
              <p className="text-sm text-[#f3e8ff]/60">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: 'pending', label: 'На модерации' },
            { key: 'approved', label: 'Одобрено' },
            { key: 'rejected', label: 'Отклонено' },
            { key: 'all', label: 'Все' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                filter === tab.key
                  ? 'bg-primary text-white'
                  : 'bg-[#1a0533] text-[#f3e8ff]/70 hover:text-[#f3e8ff] border border-primary/30'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} />
              {error}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && items.length === 0 && (
          <div className="text-center py-20 bg-[#1a0533]/50 rounded-2xl border border-primary/20">
            <Sparkles size={48} className="mx-auto mb-4 text-[#f3e8ff]/30" />
            <h3 className="text-xl font-cinzel text-[#f3e8ff] mb-2">Нет материалов</h3>
            <p className="text-[#f3e8ff]/60">
              {filter === 'pending'
                ? 'Все материалы проверены! Новые появятся здесь.'
                : 'Нет материалов в этой категории.'}
            </p>
          </div>
        )}

        {/* Items grid */}
        {!loading && !error && items.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#1a0533] border border-primary/20 overflow-hidden hover:border-primary/40 transition-all"
              >
                {/* Preview */}
                {item.media_type !== 'text' && item.preview_url && (
                  <div className="relative aspect-video bg-[#0d0118]">
                    {item.media_type === 'image' ? (
                      <Image
                        src={getImageUrl(item.preview_url)}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <video
                        src={getImageUrl(item.preview_url)}
                        className="w-full h-full object-cover"
                        controls
                      />
                    )}
                  </div>
                )}

                <div className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getMediaIcon(item.media_type)}</span>
                      <h3 className="font-bold text-[#f3e8ff] line-clamp-1">{item.title}</h3>
                    </div>
                    {getStatusBadge(item.moderation_status)}
                  </div>

                  {/* Meta */}
                  <div className="text-xs text-[#f3e8ff]/50 mb-3">
                    <span>@{item.username || item.user_id.slice(0, 8)}</span>
                    <span className="mx-2">•</span>
                    <span>{new Date(item.created_at).toLocaleDateString('ru-RU')}</span>
                    {item.ai_model && (
                      <>
                        <span className="mx-2">•</span>
                        <span className="text-primary">{item.ai_model}</span>
                      </>
                    )}
                  </div>

                  {/* Prompt preview */}
                  <p className="text-sm text-[#f3e8ff]/70 line-clamp-3 mb-4 font-mono text-xs">
                    {item.prompt_text}
                  </p>

                  {/* Actions */}
                  {item.moderation_status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(item.id)}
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
                        onClick={() => handleReject(item.id)}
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

                  {item.moderation_status === 'approved' && (
                    <div className="text-center py-2 text-green-400 text-sm">
                      ✓ Опубликовано в VK и Telegram
                    </div>
                  )}

                  {item.moderation_status === 'rejected' && (
                    <div className="text-center py-2 text-red-400 text-sm">
                      ✗ Отклонено
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
