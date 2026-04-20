'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useCallback, Suspense, useRef, type Dispatch, type SetStateAction } from 'react';
import { BookOpen, LogOut, Menu, Sparkles, X } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  logout,
  sendOtpEmail,
  verifyOtp,
  type AuthUser,
} from '@/lib/auth';
import { getImageUrl } from '@/lib/images';
import { ThemeToggle } from '@/components/ThemeToggle';
import { VkIdLoginWidget } from '@/components/VkIdLoginWidget';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);

  return (
    <Suspense fallback={<div className="h-16 md:h-18 border-b border-copper/30 bg-background/95" />}>
      <HeaderContent
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        showAuthModal={showAuthModal}
        setShowAuthModal={setShowAuthModal}
        loading={loading}
        setLoading={setLoading}
        error={error}
        setError={setError}
        user={user}
        setUser={setUser}
      />
    </Suspense>
  );
}

function HeaderContent(props: {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  showAuthModal: boolean;
  setShowAuthModal: (v: boolean) => void;
  loading: boolean;
  setLoading: (v: boolean) => void;
  error: string;
  setError: (v: string) => void;
  user: AuthUser | null;
  setUser: Dispatch<SetStateAction<AuthUser | null>>;
}) {
  const {
    mobileMenuOpen, setMobileMenuOpen,
    showAuthModal, setShowAuthModal,
    loading, setLoading,
    error, setError,
    user, setUser,
  } = props;
  const [otpStep, setOtpStep] = useState<1 | 2>(1);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpUsername, setOtpUsername] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpResendIn, setOtpResendIn] = useState(0);
  const [otpShake, setOtpShake] = useState(0);
  const otpVerifyBusy = useRef(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get('login') === 'true') {
      setShowAuthModal(true);
    }
  }, [searchParams, setShowAuthModal]);

  useEffect(() => {
    const onAvatarUpdated = (ev: Event) => {
      const d = (ev as CustomEvent<{ avatar_url?: string }>).detail;
      if (d?.avatar_url) {
        setUser((prev: AuthUser | null) =>
          prev ? { ...prev, avatar_url: d.avatar_url } : prev,
        );
      }
    };
    window.addEventListener('magikbook-avatar-updated', onAvatarUpdated);
    return () => window.removeEventListener('magikbook-avatar-updated', onAvatarUpdated);
  }, [setUser]);

  // Load user data on mount
  useEffect(() => {
    // We try to fetch the user. The browser will send the HttpOnly cookie automatically.
    // If it fails (401), the user is not logged in.
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => {
        if (!r.ok) throw new Error('Not logged in');
        return r.json();
      })
      .then(data => {
        if (data.id) {
          setUser({
            user_id: data.id,
            email: data.email || '',
            username: data.username,
            tokens: data.tokens,
            is_admin: Boolean(data.is_admin),
            avatar_url: data.avatar_url ?? undefined,
          });
        }
      })
      .catch(() => {
        // Not logged in or session expired
        setUser(null);
        // Clear manual legacy token if any
        localStorage.removeItem('magikbook_token');
      });
  }, []);

  // Reset modal state when opening
  const handleOpenAuthModal = useCallback(() => {
    setShowAuthModal(true);
    setLoading(false);
    setError('');
  }, [setShowAuthModal, setLoading, setError]);

  const handleCloseAuthModal = useCallback(() => {
    setShowAuthModal(false);
    setLoading(false);
    setError('');
    setOtpStep(1);
    setOtpEmail('');
    setOtpUsername('');
    setOtpCode('');
    setOtpResendIn(0);
  }, [setShowAuthModal, setLoading, setError]);

  useEffect(() => {
    if (otpResendIn <= 0) return;
    const t = window.setTimeout(() => setOtpResendIn((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [otpResendIn]);

  const submitOtpVerify = useCallback(
    async (code: string) => {
      if (otpVerifyBusy.current || code.length !== 6) return;
      otpVerifyBusy.current = true;
      setLoading(true);
      setError('');
      try {
        const data = await verifyOtp(otpEmail, code, otpUsername.trim() || undefined);
        const meRes = await fetch('/api/auth/me', { credentials: 'include' });
        const me = meRes.ok ? await meRes.json() : null;
        const isAdmin =
          Boolean(data.is_admin) ||
          Boolean(me?.is_admin);
        const avatarUrl =
          data.avatar_url ?? me?.avatar_url ?? undefined;
        setUser({
          user_id: data.user_id,
          email: data.email,
          username: data.username,
          tokens: data.tokens,
          is_admin: isAdmin,
          avatar_url: avatarUrl === null || avatarUrl === undefined ? undefined : String(avatarUrl),
        });
        handleCloseAuthModal();
        const callbackArr = searchParams.get('callbackUrl');
        if (callbackArr) {
          window.location.href = callbackArr;
        } else {
          window.location.reload();
        }
        window.setTimeout(() => {
          void fetch('/api/auth/me', { credentials: 'include' })
            .then((r) => (r.ok ? r.json() : null))
            .then((fresh: { id?: string; is_admin?: boolean; avatar_url?: string | null; tokens?: number } | null) => {
              if (!fresh?.id) return;
              setUser((prev) =>
                prev
                  ? {
                      ...prev,
                      is_admin: Boolean(fresh.is_admin),
                      avatar_url: fresh.avatar_url ?? prev.avatar_url,
                      tokens: typeof fresh.tokens === 'number' ? fresh.tokens : prev.tokens,
                    }
                  : prev,
              );
            });
        }, 800);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Код неверный');
        setOtpShake((k) => k + 1);
        setOtpCode('');
      } finally {
        setLoading(false);
        otpVerifyBusy.current = false;
      }
    },
    [otpEmail, otpUsername, searchParams, router, setUser, setLoading, setError, handleCloseAuthModal],
  );

  const handleSendOtp = useCallback(async () => {
    setError('');
    if (!otpEmail.trim()) {
      setError('Введите email');
      return;
    }
    setLoading(true);
    try {
      await sendOtpEmail(otpEmail.trim());
      setOtpStep(2);
      setOtpResendIn(60);
      setOtpCode('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось отправить код');
    } finally {
      setLoading(false);
    }
  }, [otpEmail, setLoading, setError]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-copper/30 bg-background/95 backdrop-blur-xl">
        <div className="container mx-auto px-4">
          <div className="flex h-16 md:h-18 items-center justify-between">
            {/* Left: Login button */}
            {user ? (
              <div className="hidden md:flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
                <Link
                  href="/cabinet"
                  className="text-sm text-foreground hover:text-primary transition-colors flex items-center gap-2 bg-card px-3 py-1.5 rounded-lg border border-primary/20"
                >
                  {user.avatar_url ? (
                    <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-primary/30">
                      <Image
                        src={getImageUrl(user.avatar_url)}
                        alt=""
                        width={32}
                        height={32}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    </span>
                  ) : (
                    <BookOpen size={14} />
                  )}
                  <span>{user.username}</span>
                  <span className="text-copper font-bold">⚡ {user.tokens}</span>
                </Link>
                {user.is_admin ? (
                  <Link
                    href="/admin/moderation"
                    title="Модерация"
                    className="shrink-0 whitespace-nowrap text-xs sm:text-sm font-bold text-amber-400/90 hover:text-amber-300 transition-colors flex items-center gap-1 border border-amber-500/30 rounded-lg px-2 py-1.5"
                  >
                    <Sparkles size={14} className="shrink-0" />
                    Модерация
                  </Link>
                ) : null}
                <button
                  onClick={async () => {
                    await logout();
                    setUser(null);
                    window.location.reload();
                  }}
                  className="text-sm text-foreground/70 hover:text-foreground transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={handleOpenAuthModal}
                className="text-sm text-foreground/70 hover:text-foreground transition-colors hidden md:block"
              >
                Войти / Кабинет
              </button>
            )}

            {/* Center: Logo + Nav */}
            <div className="flex items-center gap-6 md:gap-8 flex-1 md:flex-none justify-center">
              <Link href="/" className="flex items-center gap-2 group">
                <span className="text-2xl">✨</span>
                <span className="text-xl md:text-2xl font-cinzel font-bold text-gradient-gold">
                  MagikBook
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-6">
                <Link
                  href="/feed"
                  className="text-sm font-bold text-foreground hover:text-copper transition-colors uppercase tracking-wide"
                >
                  ЛЕНТА
                </Link>
                <Link
                  href="/my-prompt"
                  className="text-sm font-bold text-foreground hover:text-copper transition-colors uppercase tracking-wide"
                >
                  Свой ПРОМПТ
                </Link>
                <Link
                  href="/categories"
                  className="text-sm font-bold text-foreground hover:text-copper transition-colors uppercase tracking-wide"
                >
                  Категории
                </Link>
                <Link
                  href="/ritual"
                  className="text-sm font-bold text-foreground hover:text-copper transition-colors uppercase tracking-wide"
                >
                  Ритуал
                </Link>
                {user?.is_admin ? (
                  <Link
                    href="/admin/moderation"
                    className="text-sm font-bold text-amber-400/90 hover:text-amber-300 transition-colors uppercase tracking-wide flex items-center gap-1 shrink-0"
                  >
                    <Sparkles size={14} className="shrink-0" />
                    Модерация
                  </Link>
                ) : null}
              </nav>
            </div>

            {/* Right: Add prompt button */}
            <div className="flex items-center gap-3">
              <Link
                href="/submit"
                className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-all duration-300"
              >
                + Добавить промпт
              </Link>

              <ThemeToggle />

              {/* Mobile menu button */}
              <button
                type="button"
                className="md:hidden p-2 text-foreground hover:text-copper bg-card rounded-lg"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden py-4 border-t border-copper/30"
              >
                <div className="flex flex-col gap-2">
                  <Link
                    href="/feed"
                    className="block w-full px-4 py-3 text-base font-bold text-foreground hover:bg-copper/20 transition-colors uppercase tracking-wide"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    ЛЕНТА
                  </Link>
                  {user ? (
                    <Link
                      href="/cabinet"
                      className="px-4 py-3 text-base text-foreground hover:bg-copper/20 rounded-lg transition-colors text-left flex items-center gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <BookOpen size={16} />
                      Кабинет: {user.username}
                      <span className="text-copper font-bold ml-auto">⚡ {user.tokens}</span>
                    </Link>
                  ) : (
                    <button
                      onClick={() => {
                        handleOpenAuthModal();
                        setMobileMenuOpen(false);
                      }}
                      className="mx-4 mb-2 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-white font-bold text-base transition-all shadow-lg shadow-primary/20"
                    >
                      Войти в Гримуар
                    </button>
                  )}
                  <Link
                    href="/my-prompt"
                    className="block w-full px-4 py-3 text-base font-bold text-foreground hover:bg-copper/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Свой ПРОМПТ
                  </Link>
                  <Link
                    href="/categories"
                    className="block w-full px-4 py-3 text-base font-bold text-foreground hover:bg-copper/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Категории
                  </Link>
                  <Link
                    href="/grimoire"
                    className="block w-full px-4 py-3 text-base font-bold text-foreground hover:bg-copper/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    📖 Мой Гримуар
                  </Link>
                  <Link
                    href="/ritual"
                    className="block w-full px-4 py-3 text-base font-bold text-foreground hover:bg-copper/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Ритуал
                  </Link>
                  {user?.is_admin ? (
                    <Link
                      href="/admin/moderation"
                      className="block w-full px-4 py-3 text-base font-bold text-amber-400 hover:bg-amber-500/10 transition-colors flex items-center gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Sparkles size={18} />
                      Модерация
                    </Link>
                  ) : null}
                  <Link
                    href="/submit"
                    className="mx-4 mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-primary/50 text-foreground font-bold text-base transition-all hover:bg-primary/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    + Добавить промпт
                  </Link>
                  {user && (
                    <button
                      onClick={() => {
                        logout();
                        setUser(null);
                        setMobileMenuOpen(false);
                      }}
                      className="mx-4 mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-card text-card-foreground font-bold text-base transition-all border border-primary/40"
                    >
                      <LogOut size={16} />
                      Выйти
                    </button>
                  )}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={handleCloseAuthModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md mx-4 p-8 rounded-2xl bg-gradient-to-br from-card to-secondary border-2 border-primary/50 glow-purple"
          >
            <button
              onClick={handleCloseAuthModal}
              className="absolute top-4 right-4 text-foreground/50 hover:text-foreground"
            >
              <X size={24} />
            </button>

            <div className="text-center mb-6">
              <span className="text-5xl mb-4 inline-block">📖</span>
              <h2 className="text-2xl font-cinzel font-bold text-foreground mb-2">
                Вход в Гримуар
              </h2>
              <p className="text-muted-foreground font-crimson">
                Код на email — без пароля. Новый аккаунт создаётся после подтверждения почты.
              </p>
              <p className="text-xs text-muted-foreground/80 mt-3">
                Публикация в группу VK для админов — отдельно на странице «Модерация» (токен со scope
                для стены).
              </p>
            </div>

            <div className="space-y-3 mt-5">
              {otpStep === 1 && (
                <>
                  <input
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  <input
                    value={otpUsername}
                    onChange={(e) => setOtpUsername(e.target.value)}
                    placeholder="Имя (если новый аккаунт)"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <button
                    type="button"
                    onClick={() => void handleSendOtp()}
                    disabled={loading || !otpEmail.trim()}
                    className="w-full py-3 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Отправка...' : 'Получить код'}
                  </button>
                </>
              )}

              {otpStep === 2 && (
                <>
                  <p className="text-sm text-center text-foreground/70">
                    Код отправлен на <span className="text-primary font-bold">{otpEmail}</span>
                  </p>
                  <p className="text-xs text-center text-foreground/50">Введите 6-значный код из письма</p>
                  {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                  <motion.div
                    key={otpShake}
                    animate={{ x: [0, -8, 8, -8, 0] }}
                    transition={{ duration: 0.35 }}
                  >
                    <input
                      value={otpCode}
                      onChange={(e) => {
                        const d = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setOtpCode(d);
                        if (d.length === 6) void submitOtpVerify(d);
                      }}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      autoComplete="one-time-code"
                      placeholder="••••••"
                      disabled={loading}
                      className="w-full px-4 py-4 rounded-xl bg-background border border-primary/40 text-foreground text-center text-2xl font-mono tracking-[0.4em] outline-none focus:border-primary"
                    />
                  </motion.div>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep(1);
                      setOtpCode('');
                      setError('');
                    }}
                    className="w-full text-sm text-primary hover:text-primary/80"
                  >
                    Изменить email
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSendOtp()}
                    disabled={loading || otpResendIn > 0}
                    className="w-full py-2 text-sm text-foreground/70 hover:text-foreground disabled:opacity-40"
                  >
                    {otpResendIn > 0 ? `Отправить снова через ${otpResendIn} с` : 'Отправить код повторно'}
                  </button>
                </>
              )}
            </div>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-primary/25" />
              <span className="text-xs text-foreground/50 uppercase tracking-wide">или войти через</span>
              <span className="h-px flex-1 bg-primary/25" />
            </div>

            {/* key сбрасывает состояние SDK при каждом открытии/закрытии модалки */}
            <VkIdLoginWidget
              key={showAuthModal ? 'open' : 'closed'}
              onLoggedIn={async () => {
                const meRes = await fetch('/api/auth/me', { credentials: 'include' });
                if (!meRes.ok) {
                  setError('Вошли через VK, но не удалось загрузить профиль');
                  return;
                }
                const me = (await meRes.json()) as {
                  id?: string;
                  email?: string | null;
                  username?: string;
                  tokens?: number;
                  is_admin?: boolean;
                  avatar_url?: string | null;
                };
                if (!me.id) {
                  setError('Некорректный ответ профиля');
                  return;
                }
                setUser({
                  user_id: me.id,
                  email: me.email || '',
                  username: me.username || '',
                  tokens: typeof me.tokens === 'number' ? me.tokens : 0,
                  is_admin: Boolean(me.is_admin),
                  avatar_url: me.avatar_url ?? undefined,
                });
                handleCloseAuthModal();
                const callbackArr = searchParams.get('callbackUrl');
                if (callbackArr) {
                  window.location.href = callbackArr;
                } else {
                  window.location.reload();
                }
              }}
            />
          </motion.div>
        </div>
      )}
    </>
  );
}
