'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getSessionToken } from '@/lib/session';
import { Trash2, BookDashed, Sparkles, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type GrimoirePrompt = {
  id: string;
  title: string;
  prompt_text: string;
  preview_url: string | null;
  media_type: string;
  category: string;
};

export default function GrimoirePage() {
  const [prompts, setPrompts] = useState<GrimoirePrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchGrimoire = async () => {
      try {
        const authRes = await fetch('/api/auth/me');
        if (!authRes.ok) {
          router.push('/?login=true&callbackUrl=/grimoire');
          return;
        }
        setAuthorized(true);

        const response = await fetch('/api/grimoire', {
          headers: {
            'X-Session-Token': getSessionToken(),
          },
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.detail || 'Не удалось загрузить Гримуар');
        }
        setPrompts(data.prompts || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      } finally {
        setLoading(false);
      }
    };
    fetchGrimoire();
  }, []);

  const deleteFromGrimoire = async (promptId: string) => {
    try {
      const res = await fetch(`/api/grimoire/${promptId}`, {
        method: 'DELETE',
        headers: {
          'X-Session-Token': getSessionToken(),
        },
      });
      if (res.ok) {
        setPrompts((prev) => prev.filter((p) => p.id !== promptId));
      }
    } catch (e) {
      console.error('Failed to delete from grimoire', e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-cinzel font-bold text-[#f3e8ff] mb-4">Мой Гримуар</h1>
        {!authorized && loading && (
          <div className="rounded-xl border border-primary/30 bg-[#1a0533]/60 p-5 text-[#f3e8ff]/80 mb-6">
            Проверка авторизации...
          </div>
        )}
        {loading && authorized && <p className="text-[#f3e8ff]/70">Загружаем заклинания...</p>}
        {error && <p className="text-red-400">{error}</p>}
        {!loading && !error && (
          <>
            {prompts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                <div className="relative mb-8">
                  <div className="absolute inset-0 bg-primary/20 blur-[50px] rounded-full" />
                  <div className="relative w-32 h-32 bg-[#1a0533] border border-primary/30 rounded-full flex items-center justify-center shadow-2xl shadow-primary/20">
                    <BookDashed size={48} className="text-[#f3e8ff]/50" />
                    <Sparkles size={24} className="text-primary absolute -bottom-2 -left-2 animate-pulse" />
                  </div>
                </div>

                <h3 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">Гримуар пуст</h3>
                <p className="text-lg text-[#f3e8ff]/70 mb-8 max-w-md">
                  Здесь пока нет заклинаний. Сохраняйте лучшие промпты из Ленты или создавайте свои, чтобы они всегда были под рукой!
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/feed" className="px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all">
                    <Wand2 size={18} />
                    В Ленту Магии
                  </Link>
                  <Link href="/categories" className="px-6 py-3 rounded-lg border border-primary/40 bg-[#1a0533] hover:bg-[#2d0a52] text-[#f3e8ff] font-bold flex items-center justify-center transition-all">
                    Все категории
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {prompts.map((prompt) => (
                  <div key={prompt.id} className="rounded-xl border border-primary/30 bg-[#1a0533]/60 p-4 relative group">
                    <button
                      onClick={() => deleteFromGrimoire(prompt.id)}
                      className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                      title="Удалить из Гримуара"
                    >
                      <Trash2 size={16} />
                    </button>
                    <h3 className="text-lg font-bold text-[#f3e8ff] mb-2 pr-6">{prompt.title}</h3>
                    <p className="text-xs text-[#b87333] mb-2">{prompt.category}</p>
                    <pre className="text-sm text-[#f3e8ff]/80 whitespace-pre-wrap line-clamp-5">{prompt.prompt_text}</pre>
                  </div>

                ))}
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
