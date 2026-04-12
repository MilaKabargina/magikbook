'use client';

import { useState, useEffect, useRef } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useRouter } from 'next/navigation';
import { getCategoriesByType } from '@/lib/categories';
import { Sparkles, Image, Type, Video, Check, X, Upload } from 'lucide-react';
import ImageNext from 'next/image';

/** Разбор ответа upload: не падаем на HTML от прокси/nginx. */
async function parseUploadResponse(response: Response): Promise<{
  ok: boolean;
  status: number;
  data?: { detail?: string; id?: string; success?: boolean; message?: string };
  nonJsonHint?: string;
}> {
  const status = response.status;
  const text = await response.text();
  if (status === 413) {
    return {
      ok: false,
      status,
      nonJsonHint:
        'Файл больше лимита nginx (раньше было ~1MB). Лимит на сервере поднят до 50MB — обновите страницу и попробуйте снова; если ошибка осталась, уменьшите картинку.',
    };
  }
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('application/json')) {
    try {
      const data = JSON.parse(text) as {
        detail?: string;
        id?: string;
        success?: boolean;
        message?: string;
      };
      return { ok: response.ok, status, data };
    } catch {
      return {
        ok: false,
        status,
        nonJsonHint: text.trimStart().startsWith('<')
          ? 'Сервер вернул страницу ошибки вместо JSON. Проверьте прокси и лимит размера файла (nginx 413).'
          : 'Ответ не удалось разобрать как JSON.',
      };
    }
  }
  return {
    ok: false,
    status,
    nonJsonHint: text.trimStart().startsWith('<')
      ? status >= 502
        ? 'Шлюз вернул HTML (502/504): Next.js недоступен или таймаут. Повторите позже.'
        : 'Сервер вернул HTML вместо JSON (часто лимит размера тела у nginx до 1MB на фото — на сервере выставлено 50MB).'
      : `Неожиданный ответ (${status}).`,
  };
}

/** Нейросети для загрузки картинок/видео: id уходит в API как `ai_model` (строка). */
const AI_MODELS_IMAGE_VIDEO_GROUPS: {
  label: string;
  models: { id: string; name: string; icon: string }[];
}[] = [
  {
    label: 'Генерация изображений',
    models: [
      { id: 'midjourney', name: 'Midjourney', icon: '🎨' },
      { id: 'dalle', name: 'DALL-E / DALL-E 3 (OpenAI)', icon: '🖼️' },
      { id: 'stable_diffusion', name: 'Stable Diffusion / SDXL', icon: '🧊' },
      { id: 'flux', name: 'Flux (Black Forest Labs)', icon: '⚡' },
      { id: 'ideogram', name: 'Ideogram', icon: '📝' },
      { id: 'leonardo', name: 'Leonardo.AI', icon: '🦁' },
      { id: 'firefly', name: 'Adobe Firefly', icon: '🔥' },
      { id: 'imagen', name: 'Google Imagen / Nano Banana', icon: '✨' },
      { id: 'kandinsky', name: 'Kandinsky (Сбер)', icon: '🌸' },
      { id: 'recraft', name: 'Recraft', icon: '📐' },
      { id: 'playground', name: 'Playground AI', icon: '🛝' },
      { id: 'bing_designer', name: 'Microsoft Designer / Bing', icon: '🔷' },
      { id: 'nightcafe', name: 'NightCafe', icon: '🌙' },
      { id: 'canva', name: 'Canva AI', icon: '🎀' },
      { id: 'freepik', name: 'Freepik AI', icon: '🦅' },
      { id: 'grok_image', name: 'Grok (xAI) — изображения', icon: '🛰️' },
    ],
  },
  {
    label: 'Генерация видео',
    models: [
      { id: 'runway', name: 'Runway (Gen-2 / Gen-3)', icon: '🎬' },
      { id: 'pika', name: 'Pika Labs', icon: '🦎' },
      { id: 'kling', name: 'Kling AI', icon: '👁️' },
      { id: 'luma', name: 'Luma Dream Machine', icon: '💫' },
      { id: 'veo', name: 'Google Veo', icon: '▶️' },
      { id: 'sora', name: 'OpenAI Sora', icon: '🎞️' },
      { id: 'haiper', name: 'Haiper', icon: '🌊' },
      { id: 'pixverse', name: 'PixVerse', icon: '🎥' },
      { id: 'stable_video', name: 'Stable Video Diffusion', icon: '🎦' },
      { id: 'hailuo_minimax', name: 'MiniMax / Hailuo', icon: '🌀' },
      { id: 'capcut', name: 'CapCut / TikTok AI', icon: '✂️' },
      { id: 'heygen', name: 'HeyGen', icon: '🎙️' },
      { id: 'synthesia', name: 'Synthesia', icon: '🤖' },
    ],
  },
  {
    label: 'Чаты и универсальные',
    models: [
      { id: 'chatgpt', name: 'ChatGPT (GPT-4o и др.)', icon: '💬' },
      { id: 'claude', name: 'Claude', icon: '📚' },
      { id: 'gemini', name: 'Google Gemini', icon: '♊' },
      { id: 'replicate', name: 'Replicate (разные модели)', icon: '📦' },
      { id: 'huggingface', name: 'Hugging Face Spaces', icon: '🤗' },
      { id: 'other', name: 'Другое', icon: '🔮' },
    ],
  },
];

export default function SubmitPage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('excuses');
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'video'>('text');
  const [promptText, setPromptText] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [submitCooldown, setSubmitCooldown] = useState(false);
  const [resultExample, setResultExample] = useState('');
  const [resultImageUrl, setResultImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Soft auth check - middleware already handles protection
  // This just updates UI state without redirect loops
  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => {
        if (res.ok) {
          setIsAuthenticated(true);
        }
        // If not ok, middleware will handle redirect; don't create loop here
      })
      .catch(() => {
        // Network error - don't redirect, let user see error state
        setStatus('Ошибка проверки авторизации. Обновите страницу.');
      });
  }, []);

  // Filter categories by media type
  const availableCategories = getCategoriesByType(mediaType);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (aligned with API, max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        setStatus('Файл слишком большой (макс 50MB)');
        return;
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];
      if (!validTypes.includes(file.type)) {
        setStatus('Неподдерживаемый формат файла');
        return;
      }

      setSelectedFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      setStatus('');
    }
  };

  // Clear selected file
  const clearFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Update category when media type changes
  const handleMediaTypeChange = (newType: 'text' | 'image' | 'video') => {
    setMediaType(newType);
    const cats = getCategoriesByType(newType);
    if (cats.length > 0) {
      setCategory(cats[0].slug);
    }
    // Clear file when changing media type
    clearFile();
    // Reset AI model
    setAiModel('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('');
    if (!isAuthenticated) {
      setStatus('Войди в аккаунт, чтобы добавлять контент.');
      return;
    }

    if (title.trim().length < 5) {
      setStatus('Название должно содержать минимум 5 символов.');
      return;
    }

    if (promptText.trim().length < 20) {
      setStatus('Текст промпта слишком короткий (минимум 20 символов).');
      return;
    }

    // Require AI model for image/video
    if (mediaType !== 'text' && !aiModel) {
      setStatus('Выберите нейросеть, которой был создан контент.');
      return;
    }

    // Require file for image/video
    if (mediaType !== 'text' && !selectedFile) {
      setStatus('Загрузите файл изображения или видео.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('prompt_text', promptText);
      formData.append('category', category);
      formData.append('media_type', mediaType);
      formData.append('ai_model', aiModel);
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      if (resultExample.trim()) {
        formData.append('result_example', resultExample.trim());
      }
      if (resultImageUrl.trim()) {
        formData.append('result_image_url', resultImageUrl.trim());
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const parsed = await parseUploadResponse(response);
      if (parsed.nonJsonHint) {
        throw new Error(parsed.nonJsonHint);
      }
      if (!parsed.ok) {
        throw new Error(parsed.data?.detail || 'Ошибка публикации');
      }

      setStatus('Материал отправлен на модерацию! После проверки он появится в ленте.');
      setTitle('');
      setPromptText('');
      setAiModel('');
      setResultExample('');
      setResultImageUrl('');
      clearFile();

      // Cooldown to prevent spam
      setSubmitCooldown(true);
      setTimeout(() => setSubmitCooldown(false), 10000);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Ошибка публикации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-foreground mb-3">Добавить промпт</h1>
          <p className="text-foreground/70 mb-8">
            Поделись своим заклинанием с сообществом. Лучшие промпты попадут в тренды!
          </p>

          {!isAuthenticated && (
            <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
              <p className="font-medium">⚠️ Требуется авторизация</p>
              <p className="text-sm mt-1">Войдите через меню сверху, чтобы добавлять промпты</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="rounded-2xl border border-primary/30 bg-card/60 p-6 space-y-6">
            {/* Media Type Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Тип контента</label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleMediaTypeChange('text')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${mediaType === 'text'
                    ? 'bg-primary/20 border-primary text-primary'
                    : 'bg-background border-primary/30 text-foreground/70 hover:border-primary/50'
                    }`}
                >
                  <Type size={24} />
                  <span className="text-sm font-medium">Текст</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMediaTypeChange('image')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${mediaType === 'image'
                    ? 'bg-copper/20 border-copper text-copper'
                    : 'bg-background border-primary/30 text-foreground/70 hover:border-primary/50'
                    }`}
                >
                  <Image size={24} />
                  <span className="text-sm font-medium">Картинка</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMediaTypeChange('video')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${mediaType === 'video'
                    ? 'bg-purple-500/20 border-purple-500 text-purple-400'
                    : 'bg-background border-primary/30 text-foreground/70 hover:border-primary/50'
                    }`}
                >
                  <Video size={24} />
                  <span className="text-sm font-medium">Видео</span>
                </button>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Название</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например: 'Отмазка от начальника про сроки'"
                maxLength={120}
                className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary transition-colors"
                required
              />
              <p className="text-xs text-foreground/40 mt-1 text-right">{title.length}/120</p>
            </div>

            {/* Category Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Категория</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
                {availableCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setCategory(cat.slug)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all text-left ${category === cat.slug
                      ? 'bg-primary/20 border border-primary text-primary'
                      : 'bg-background border border-primary/20 text-foreground/80 hover:border-primary/40'
                      }`}
                  >
                    <span>{cat.emoji}</span>
                    <span className="truncate">{cat.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* AI Model Selection - required for image/video */}
            {mediaType !== 'text' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">
                  Нейросеть <span className="text-red-400">*</span>
                </label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full max-w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                  required
                >
                  <option value="" disabled>Выберите нейросеть...</option>
                  {AI_MODELS_IMAGE_VIDEO_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.models.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.icon} {model.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="text-xs text-foreground/50">Укажите, какой нейросетью был создан контент</p>
              </div>
            )}

            {/* File Upload for image/video */}
            {mediaType !== 'text' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">
                  Загрузить файл <span className="text-red-400">*</span>
                </label>

                {!previewUrl ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-primary/30 hover:border-primary/60 rounded-xl p-8 cursor-pointer transition-all text-center"
                  >
                    <Upload size={32} className="mx-auto mb-3 text-foreground/50" />
                    <p className="text-foreground/70 text-sm mb-1">
                      Нажмите или перетащите файл сюда
                    </p>
                    <p className="text-foreground/40 text-xs">
                      {mediaType === 'image' ? 'PNG, JPG, WebP, GIF (до 10MB)' : 'MP4, WebM (до 10MB)'}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={mediaType === 'image' ? 'image/*' : 'video/*'}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-primary/30">
                    {mediaType === 'image' ? (
                      <div className="relative aspect-video">
                        <ImageNext
                          src={previewUrl}
                          alt="Preview"
                          fill
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <video
                        src={previewUrl}
                        controls
                        className="w-full aspect-video"
                      />
                    )}
                    <button
                      type="button"
                      onClick={clearFile}
                      className="absolute top-2 right-2 p-2 rounded-full bg-black/70 text-white hover:bg-black/90 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Prompt Text */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">Текст промпта</label>
              <textarea
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder={mediaType === 'text'
                  ? "Вставь сюда готовый промпт для ChatGPT или Claude..."
                  : "Опиши, что должно быть на изображении или в видео..."
                }
                rows={8}
                maxLength={5000}
                className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none resize-none focus:border-primary transition-colors font-mono text-sm"
                required
              />
              <p className="text-xs text-foreground/40 mt-1 text-right">{promptText.length}/5000</p>
            </div>

            {/* Пример результата (опционально) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">
                Пример результата
                <span className="ml-2 text-xs text-foreground/40">(необязательно, но увеличивает шансы попасть в тренды)</span>
              </label>
              <textarea
                value={resultExample}
                onChange={(e) => setResultExample(e.target.value)}
                placeholder={
                  mediaType === 'text'
                    ? 'Вставь сюда готовый ответ нейросети на этот промпт...'
                    : 'Опиши, что получилось на картинке...'
                }
                rows={4}
                maxLength={2000}
                className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none resize-none focus:border-primary transition-colors text-sm"
              />
              <p className="text-xs text-foreground/40 text-right">{resultExample.length}/2000</p>
            </div>

            {/* URL изображения результата (для текстовых промптов) */}
            {mediaType === 'text' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80">
                  Ссылка на скриншот результата
                  <span className="ml-2 text-xs text-foreground/40">(необязательно)</span>
                </label>
                <input
                  value={resultImageUrl}
                  onChange={(e) => setResultImageUrl(e.target.value)}
                  placeholder="https://... (ссылка на скриншот ответа нейросети)"
                  type="url"
                  className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary transition-colors"
                />
                <p className="text-xs text-foreground/50">
                  Промпты с примером результата в 3 раза чаще попадают в тренды ✨
                </p>
              </div>
            )}

            {/* Info about moderation */}
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-200 text-sm">
              <p className="font-medium mb-1">ℹ️ О модерации</p>
              <p className="text-blue-200/80">
                После отправки контент проходит модерацию. После одобрения он будет опубликован 
                в VK и Telegram, а затем добавлен в ленту. Обычно это занимает до 24 часов.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !isAuthenticated || submitCooldown}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-primary-foreground/35 border-t-primary-foreground rounded-full animate-spin" />
                  Отправляем...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Отправить на модерацию
                </>
              )}
            </button>

            {/* Status Message */}
            {status && (
              <div className={`p-4 rounded-xl text-center ${status.includes('отправлен') || status.includes('успешно')
                ? 'bg-green-500/10 border border-green-500/30 text-green-400'
                : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}>
                <div className="flex items-center justify-center gap-2">
                  {status.includes('отправлен') && <Check size={18} />}
                  <span>{status}</span>
                </div>
              </div>
            )}
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
