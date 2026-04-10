'use client';

import { useState, useEffect, useCallback, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Sparkles, Copy, Loader2, X, Star, Check } from 'lucide-react';
import { getToken, setToken } from '@/lib/auth';
import { getSessionToken } from '@/lib/session';
import { TelegramLoginWidget, type TelegramUser } from '@/components/TelegramLoginWidget';
import { PromptSyntxCta } from '@/components/PromptSyntxCta';

import { getCategoryBySlug } from '@/lib/categories';

function MyPromptPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; tokens: number } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.id) setUser({ id: data.id, tokens: data.tokens });
      })
      .catch(() => setUser(null));
  }, []);

  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('creative');
  const [model, setModel] = useState('chatgpt');
  const [style, setStyle] = useState('magic');
  const promptPrefillApplied = useRef(false);
  const remixPrefillApplied = useRef(false);

  useEffect(() => {
    const remixId = searchParams.get('remix');
    if (remixId && !remixPrefillApplied.current) {
      remixPrefillApplied.current = true;
      fetch(`/api/prompts/${encodeURIComponent(remixId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((p) => {
          if (!p) {
            toast.error('Промпт для ремикса не найден');
            remixPrefillApplied.current = false;
            return;
          }
          const text = String(p.prompt_text ?? p.promptText ?? '').trim();
          if (text) setTopic(text);
          if (p.media_type && p.media_type !== 'text') {
            setCategory('image');
            setModel('midjourney');
          } else {
            setCategory('creative');
            setModel('chatgpt');
          }
          toast.success('Текст загружен для ремикса — отредактируй и сгенерируй заново');
          router.replace('/my-prompt', { scroll: false });
        })
        .catch(() => {
          toast.error('Не удалось загрузить промпт');
          remixPrefillApplied.current = false;
        });
      return;
    }

    const raw = searchParams.get('prompt');
    if (!raw || promptPrefillApplied.current) return;
    try {
      const decoded = decodeURIComponent(raw);
      if (decoded.trim()) {
        promptPrefillApplied.current = true;
        setTopic(decoded);
        toast.success('Промпт загружен из библиотеки ✨');
        router.replace('/my-prompt', { scroll: false });
      }
    } catch {
      /* ignore malformed query */
    }
  }, [searchParams, router]);

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [publishStatus, setPublishStatus] = useState('');
  const [showPaywall, setShowPaywall] = useState(false);

  // Paywall modal states
  const [isBuyingStars, setIsBuyingStars] = useState(false);
  const [isCheckingSub, setIsCheckingSub] = useState(false);
  const [paywallMessage, setPaywallMessage] = useState('');
  const [sponsorChannel, setSponsorChannel] = useState<{ channel_username: string; channel_url: string; reward_mana: number } | null>(null);

  // Fetch sponsor channel on mount
  useEffect(() => {
    fetch('/api/paywall/sponsor-channel')
      .then(r => r.json())
      .then(data => setSponsorChannel(data))
      .catch(() => setSponsorChannel({
        channel_username: '@magikbook_sponsor',
        channel_url: 'https://t.me/magikbook_sponsor',
        reward_mana: 10
      }));
  }, []);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    setGeneratedPrompt('');

    try {
      const token = getToken();
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Token': getSessionToken(),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          input: topic,
          category,
          model,
          style,
        }),
      });

      if (response.status === 402) {
        setShowPaywall(true);
        setIsGenerating(false);
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to generate');
      }

      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let done = false;

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const dataStr = line.replace('data: ', '').trim();
                if (!dataStr) continue;
                try {
                  const data = JSON.parse(dataStr);
                  if (data.text) {
                    setGeneratedPrompt(prev => prev + data.text);
                  }
                } catch (e) {
                  console.error('Failed to parse SSE line', e);
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Generation error:', error);
      setGeneratedPrompt('Произошла ошибка при генерации. Попробуйте снова.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = async () => {
    let textToCopy = generatedPrompt;
    const cat = getCategoryBySlug(category);
    if (cat?.isB2B) {
      textToCopy += '\n\n---\nСгенерировано в MagikBook. Спонсор дня — Kamorka Studio (Разработка AI-ботов)';
    } else {
      textToCopy += '\n\n---\nСгенерировано в MagikBook: https://magikbook.app';
    }

    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePublishPrompt = async () => {
    if (!user) {
      setPublishStatus('Нужно войти, чтобы публиковать в ленту.');
      return;
    }
    try {
      const response = await fetch('/api/prompts/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: topic.slice(0, 80) || 'Пользовательский промпт',
          prompt_text: generatedPrompt,
          category,
          media_type: 'text',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Ошибка публикации');
      }
      setPublishStatus('Твоё заклинание добавлено в Ленту!');
    } catch (error) {
      setPublishStatus(error instanceof Error ? error.message : 'Ошибка публикации');
    }
  };

  // Paywall handlers
  const handleTelegramAuth = useCallback(async (tgUser: TelegramUser) => {
    try {
      const res = await fetch('/api/auth/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tgUser),
      });
      if (res.ok) {
        const data = await res.json();
        setUser({ id: data.user_id, tokens: data.tokens });
        setPaywallMessage('✅ Успешный вход! Попробуй сгенерировать снова.');
        setTimeout(() => setShowPaywall(false), 2000);
      } else {
        const err = await res.json();
        setPaywallMessage(`❌ ${err.detail || 'Ошибка входа через Telegram'}`);
      }
    } catch {
      setPaywallMessage('❌ Сетевая ошибка при входе');
    }
  }, []);


  const handleBuyWithStars = async () => {
    if (!user) {
      setPaywallMessage('❌ Сначала войдите через Telegram или зарегистрируйтесь');
      return;
    }

    setIsBuyingStars(true);
    try {
      const res = await fetch('/api/paywall/stars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stars_amount: 50 })
      });
      const data = await res.json();
      if (res.ok) {
        setPaywallMessage(`✅ ${data.message}`);
        setTimeout(() => {
          setShowPaywall(false);
          setPaywallMessage('');
        }, 2000);
      } else {
        setPaywallMessage(`❌ ${data.detail || 'Ошибка покупки'}`);
      }
    } catch {
      setPaywallMessage('❌ Ошибка сети');
    } finally {
      setIsBuyingStars(false);
    }
  };

  const handleSponsorSubscription = async () => {
    if (!user) {
      window.open(sponsorChannel?.channel_url || 'https://t.me/magikbook_sponsor', '_blank');
      setPaywallMessage('👆 Откройте канал и подпишитесь, затем нажмите "Проверить"');
      return;
    }

    setIsCheckingSub(true);
    try {
      const res = await fetch('/api/paywall/check-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ channel_username: sponsorChannel?.channel_username || '@MagikBook_Sponsor' })
      });

      const data = await res.json();
      if (res.ok) {
        setPaywallMessage(`✅ ${data.message}`);
        setTimeout(() => {
          setShowPaywall(false);
          setPaywallMessage('');
        }, 2000);
      } else {
        setPaywallMessage(`❌ ${data.detail || 'Подписка не найдена'}`);
      }
    } catch {
      setPaywallMessage('❌ Ошибка сети');
    } finally {
      setIsCheckingSub(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-[#f3e8ff] mb-4">
              Создать свой ПРОМПТ
            </h1>
            <p className="text-lg text-muted-foreground">
              Магия нейросетей превратит твою идею в идеальное заклинание.
            </p>
          </div>

          <div className="bg-[#1a0533] border border-primary/30 rounded-2xl p-6 md:p-8 mb-8 shadow-2xl shadow-primary/10">
            <div className="space-y-6">
              <div>
                <label className="block text-[#f3e8ff] mb-2 font-medium">Опиши свою задачу (о чем промпт?)</label>
                <textarea
                  className="w-full bg-[#0d0118] border border-border/50 rounded-xl p-4 text-[#f3e8ff] placeholder-muted-foreground focus:outline-none focus:border-primary/60 transition-colors resize-none"
                  rows={4}
                  placeholder="Например: хочу написать письмо начальнику об отпуске, но чтобы звучало уважительно и с аргументами..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#f3e8ff]/80 text-sm mb-2">Категория</label>
                  <select
                    className="w-full bg-[#0d0118] border border-border/50 rounded-xl p-3 text-[#f3e8ff] focus:outline-none focus:border-primary/60 appearance-none"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="work">Работа / Бизнес</option>
                    <option value="creative">Творчество / Тексты</option>
                    <option value="image">Картинки (Midjourney)</option>
                    <option value="fun">Развлечения / Юмор</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#f3e8ff]/80 text-sm mb-2">Нейросеть</label>
                  <select
                    className="w-full bg-[#0d0118] border border-border/50 rounded-xl p-3 text-[#f3e8ff] focus:outline-none focus:border-primary/60 appearance-none"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    <option value="chatgpt">ChatGPT / Claude</option>
                    <option value="midjourney">Midjourney / SD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#f3e8ff]/80 text-sm mb-2">Стиль</label>
                  <select
                    className="w-full bg-[#0d0118] border border-border/50 rounded-xl p-3 text-[#f3e8ff] focus:outline-none focus:border-primary/60 appearance-none"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                  >
                    <option value="magic">Магический 🔮</option>
                    <option value="formal">Строгий 👔</option>
                    <option value="sarcastic">Саркастичный 😈</option>
                    <option value="friendly">Дружелюбный 😊</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleGenerate}
                  disabled={isGenerating || !topic.trim()}
                  className="flex items-center gap-3 px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg transition-all duration-300 glow-purple-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <Sparkles size={24} />
                  )}
                  <span>{isGenerating ? 'Колдуем...' : 'Сгенерировать Промпт'}</span>
                </motion.button>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#1a0533]/95 to-[#0d0118]/90 border-2 border-[#b87333]/45 rounded-2xl p-6 mb-8 shadow-[0_0_32px_-8px_rgba(184,115,51,0.35)]">
            <p className="text-sm sm:text-base text-[#f3e8ff]/85 mb-4 leading-relaxed">
              Сгенерировать изображение по идее — через партнёра SYNTX (не тратит токены MagikBook на картинки).
            </p>
            <PromptSyntxCta
              variant="hero"
              promptText={
                generatedPrompt.trim() || topic.trim() || undefined
              }
            />
          </div>

          {generatedPrompt && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-gradient-to-br from-[#1a0533] to-[#2d0a52] border-2 border-primary/50 rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />

              <h3 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4 flex items-center gap-2">
                <Sparkles size={20} className="text-primary" />
                Твой магический промпт готов:
              </h3>

              <pre className="p-4 rounded-xl bg-[#0d0118] border-l-4 border-primary text-[#f3e8ff]/90 font-mono text-sm leading-relaxed whitespace-pre-wrap mb-6">
                {generatedPrompt}
              </pre>

              <div className="flex justify-end">
                <div className="flex flex-wrap gap-3 justify-end">
                  <button
                    onClick={handleCopyPrompt}
                    className={`flex items-center justify-center gap-2 py-2 px-6 rounded-lg font-bold text-sm transition-all ${copied
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30'
                      }`}
                  >
                    <Copy size={16} />
                    <span>{copied ? 'Скопировано!' : 'Скопировать'}</span>
                  </button>
                  <button
                    onClick={handlePublishPrompt}
                    className="flex items-center justify-center gap-2 py-2 px-6 rounded-lg font-bold text-sm transition-all bg-[#b87333]/20 text-[#b87333] border border-[#b87333]/40 hover:bg-[#b87333]/30"
                  >
                    Опубликовать в Ленту
                  </button>
                </div>
              </div>
              {publishStatus && (
                <p className={`mt-3 text-sm ${publishStatus.includes('добавлено') ? 'text-green-400' : 'text-amber-300'}`}>
                  {publishStatus}
                </p>
              )}
            </motion.div>
          )}
        </motion.div>
      </main>

      <Footer />

      {/* PAYWALL MODAL */}
      <AnimatePresence>
        {showPaywall && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md rounded-2xl bg-gradient-to-b from-[#1a0533] to-[#0d0118] border-2 border-primary/50 p-6 shadow-2xl shadow-primary/20"
            >
              <button
                onClick={() => setShowPaywall(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-white transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto bg-primary/20 rounded-full flex items-center justify-center mb-4 text-3xl">
                  🔋
                </div>
                <h2 className="text-2xl font-cinzel font-bold text-[#f3e8ff] mb-2">
                  Магия иссякла
                </h2>
                <p className="text-[#f3e8ff]/80">
                  Баланс твоей маны на сегодня равен нулю. Она полностью восстановится завтра в 00:00.
                </p>
              </div>

              {paywallMessage && (
                <div className={`mb-4 p-3 rounded-xl text-center text-sm font-medium ${paywallMessage.startsWith('✅')
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : paywallMessage.startsWith('👆')
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                  {paywallMessage}
                </div>
              )}

              <div className="space-y-3 mb-6">
                {!user && (
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <span className="text-2xl">🎁</span>
                      <div className="text-left">
                        <p className="font-bold text-[#f3e8ff]">Бесплатная Мана</p>
                        <p className="text-xs text-muted-foreground">Войди через Telegram (+10)</p>
                      </div>
                    </div>
                    <div className="flex shrink-0">
                      <TelegramLoginWidget
                        botName="magikbook_bot"
                        onAuth={handleTelegramAuth}
                        buttonSize="large"
                        lang="ru"
                        requestAccess="write"
                        uniqueId="my-prompt-paywall"
                      />
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-[#b87333]/10 border border-[#b87333]/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Star className="text-[#b87333]" fill="currentColor" size={24} />
                    <div className="text-left">
                      <p className="font-bold text-[#f3e8ff]">Купить Ману</p>
                      <p className="text-xs text-muted-foreground">Восстановить за 50 ⭐️</p>
                    </div>
                  </div>
                  <button
                    onClick={handleBuyWithStars}
                    disabled={isBuyingStars}
                    className="px-4 py-2 bg-[#b87333] text-white text-sm font-bold rounded-lg hover:bg-[#b87333]/80 transition-colors disabled:opacity-50"
                  >
                    {isBuyingStars ? <Loader2 size={16} className="animate-spin" /> : 'Купить'}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📢</span>
                    <div className="text-left">
                      <p className="font-bold text-[#f3e8ff]">Спонсорская Мана</p>
                      <p className="text-xs text-muted-foreground">Подпишись на канал (+10)</p>
                    </div>
                  </div>
                  <button
                    onClick={handleSponsorSubscription}
                    disabled={isCheckingSub}
                    className="px-4 py-2 bg-blue-500 text-white text-sm font-bold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 min-w-[100px]"
                  >
                    {isCheckingSub ? <Loader2 size={16} className="animate-spin" /> : user ? 'Проверить' : 'Перейти'}
                  </button>
                </div>
              </div>

              <p className="text-center text-xs text-muted-foreground">
                Мана восстанавливается каждый день в 00:00
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MyPromptPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0d0118]" />}>
      <MyPromptPageInner />
    </Suspense>
  );
}
