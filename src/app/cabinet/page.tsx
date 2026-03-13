'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Copy, Gift, Sparkles, User, LogOut, Loader2 } from 'lucide-react';
import { getToken, removeToken } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function CabinetPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [dailyBonusClaimed, setDailyBonusClaimed] = useState(false);
  const [dailyBonusMsg, setDailyBonusMsg] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          removeToken();
          router.push('/');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [router]);

  const handleCopyLink = async () => {
    if (!user) return;
    const link = `${window.location.origin}/?ref=${user.referral_code}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    removeToken();
    window.location.href = '/';
  };

  const handleDailyBonus = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/auth/daily-bonus', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        setDailyBonusClaimed(true);
        setDailyBonusMsg(data.message);
        setUser((u: any) => ({ ...u, tokens: data.tokens }));
      } else {
        setDailyBonusMsg(data.detail || 'Ошибка');
        setDailyBonusClaimed(true); // already claimed today
      }
    } catch {
      setDailyBonusMsg('Ошибка сети');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0118] flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto space-y-6"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-[#f3e8ff] mb-4">
              Кабинет Мага
            </h1>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Profile Info */}
            <div className="md:col-span-1 bg-[#1a0533] border border-primary/30 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-primary to-[#b87333] rounded-full flex items-center justify-center mb-4">
                <User size={48} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-[#f3e8ff] mb-1">{user.username}</h2>
              <p className="text-muted-foreground mb-6">{user.email}</p>

              <div className="w-full bg-[#0d0118] rounded-xl p-4 border border-primary/20 mb-6">
                <p className="text-sm text-muted-foreground mb-1">Магическая энергия</p>
                <div className="flex items-center justify-center gap-2 text-3xl font-bold text-primary">
                  <Sparkles size={24} />
                  {user.tokens}
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full py-2 px-4 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
              >
                <LogOut size={16} /> Выйти
              </button>
            </div>

            {/* Referral / Magnet */}
            <div className="md:col-span-2 space-y-6">
              <div className="bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border-2 border-[#b87333]/50 rounded-2xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#b87333]/20 rounded-full blur-[64px]" />

                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-[#b87333]/20 rounded-xl flex items-center justify-center">
                    <Gift size={24} className="text-[#b87333]" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#f3e8ff]">Пригласи друга</h3>
                    <p className="text-[#b87333]">Получите ману вместе!</p>
                  </div>
                </div>

                <p className="text-[#f3e8ff]/80 mb-6">
                  Поделись этой ссылкой с другом. Как только он зарегистрируется, ты получишь <strong className="text-primary">+50 энергии</strong>, а твой друг <strong className="text-primary">+15 энергии</strong> для генерации промптов.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 bg-[#0d0118] border border-border/50 rounded-xl p-3 flex items-center overflow-hidden">
                    <span className="text-[#f3e8ff]/50 truncate select-all">
                      {typeof window !== 'undefined' ? `${window.location.origin}/?ref=${user.referral_code}` : `https://magikbook.app/?ref=${user.referral_code}`}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyLink}
                    className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${copied
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-[#b87333] hover:bg-[#b87333]/90 text-white'
                      }`}
                  >
                    <Copy size={18} />
                    {copied ? 'Скопировано!' : 'Копировать'}
                  </button>
                </div>
              </div>

              {/* Tasks to get more mana */}
              <div className="bg-[#1a0533] border border-primary/30 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-[#f3e8ff] mb-4">Способы получить ману:</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#0d0118] border border-border/30">
                    <div>
                      <span className="text-[#f3e8ff]/80">Ежедневный бонус</span>
                      {dailyBonusMsg && (
                        <p className="text-xs text-primary mt-0.5">{dailyBonusMsg}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-primary font-bold">+5</span>
                      <button
                        onClick={handleDailyBonus}
                        disabled={dailyBonusClaimed}
                        className="px-3 py-1 rounded-lg text-xs font-bold transition-all bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {dailyBonusClaimed ? '✓' : 'Забрать'}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#0d0118] border border-border/30">
                    <span className="text-[#f3e8ff]/80">Подписка на ТГ-канал (скоро)</span>
                    <span className="text-primary font-bold">+20</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
