'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, ExternalLink, RefreshCw, Clock, Save } from 'lucide-react';

type TokenStatus = {
  exists: boolean;
  source: 'file' | 'env' | 'none';
  age_days: number | null;
};

/**
 * Виджет установки токена админа для постинга.
 * Использует официальное приложение Kate Mobile (client_id=2685278) для генерации
 * Standalone-токена (без привязки к IP-адресу).
 */
export function VkIdPublishTokenWidget() {
  const [status, setStatus] = useState<TokenStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState('');

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/vk/publish-token-status', { credentials: 'include' });
      if (res.ok) {
        setStatus((await res.json()) as TokenStatus);
      } else {
        setStatus(null);
      }
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = tokenInput.trim();
    if (!token) return;

    // Пытаемся извлечь access_token, если вставили урл целиком (vk.com/blank.html#access_token=...)
    let finalToken = token;
    const match = token.match(/access_token=([a-zA-Z0-9_-]+)/);
    if (match) {
      finalToken = match[1];
    } else if (token.includes('http')) {
      setMessage('В урле не найден access_token. Скопируйте правильную ссылку.');
      return;
    }

    setSaveLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/vk/save-publish-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: finalToken }),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      setMessage('✅ Токен успешно сохранён!');
      setTokenInput('');
      void fetchStatus();
    } catch (err: any) {
      setMessage(`❌ Ошибка сохранения: ${err.message}`);
    } finally {
      setSaveLoading(false);
    }
  };

  // URL авторизации через Kate Mobile для получения бессрочного токена без IP binding
  const KATE_MOBILE_AUTH_URL =
    'https://oauth.vk.com/authorize?client_id=2685278&scope=wall,photos,groups,offline&response_type=token&v=5.131';

  return (
    <div className="rounded-xl border border-primary/30 bg-card p-4 mb-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-cinzel font-semibold text-foreground">
            Токен VK для постинга (Standalone)
          </h3>
          <p className="text-xs text-foreground/55 mt-0.5 max-w-lg">
            В связи с новыми ограничениями VK, постинг с сервера возможен только через вечный
            пользовательский токен от авторизованного Standalone-приложения (например, официального
            клиента Kate Mobile), у которого отключена строгая привязка к IP-адресу пользователя.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchStatus()}
          disabled={loading}
          className="shrink-0 p-1.5 rounded-lg text-foreground/50 hover:text-foreground hover:bg-secondary/60 transition-colors"
          title="Обновить статус"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="mb-4">
        {loading ? (
          <span className="text-sm text-foreground/50">Проверка...</span>
        ) : status?.exists ? (
          <span className="flex items-center gap-1.5 text-sm text-green-400">
            <CheckCircle size={15} />
            Токен активен ({status.source === 'file' ? 'из файла' : 'из .env'})
            {status.age_days !== null && `, обновлён ${status.age_days} дн. назад`}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-amber-400 text-sm">
            <AlertCircle size={15} />
            Токен не задан. Автопубликация отключена.
          </span>
        )}
      </div>

      <div className="space-y-4">
        <a
          href={KATE_MOBILE_AUTH_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0077FF]/10 text-[#0077FF] border border-[#0077FF]/30 hover:bg-[#0077FF]/20 text-sm font-medium transition-colors"
        >
          1. Сгенерировать токен (Kate Mobile)
          <ExternalLink size={14} />
        </a>

        <form onSubmit={handleSave} className="flex items-start gap-2">
          <div className="flex-1">
            <input
              type="text"
              placeholder="2. Вставьте URL (blank.html#access_token=...) или сам токен"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={!tokenInput.trim() || saveLoading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {saveLoading ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
            Сохранить
          </button>
        </form>

        {message && (
          <p className={`text-sm font-medium ${message.includes('✅') ? 'text-green-400' : 'text-amber-400'}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
