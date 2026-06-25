'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useCallback, Suspense, useRef, type Dispatch, type SetStateAction } from 'react';
import { BookOpen, LogOut, Menu, Sparkles, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import {
  login,
  logout,
  register,
  sendOtpEmail,
  verifyOtp,
  type AuthUser,
} from '@/lib/auth';
import { getImageUrl } from '@/lib/images';
import { isRuProviderEmail, RU_EMAIL_ERROR } from '@/lib/ruEmail';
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
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'otp'>('login');
  const [pwEmail, setPwEmail] = useState('');
  const [pwPassword, setPwPassword] = useState('');
  const [pwUsername, setPwUsername] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpUsername, setOtpUsername] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpResendIn, setOtpResendIn] = useState(0);
  const [otpShake, setOtpShake] = useState(0);
  const otpVerifyBusy = useRef(false);

  const searchParams = useSearchParams();

  const getSafeCallbackPath = useCallback((): string | null => {
    const callbackUrl = searchParams.get('callbackUrl');
    if (!callbackUrl || typeof window === 'undefined') return null;
    try {
      const resolved = new URL(callbackUrl, window.location.origin);
      if (resolved.origin !== window.location.origin) return null;
      return `${resolved.pathname}${resolved.search}${resolved.hash}`;
    } catch {
      return null;
    }
  }, [searchParams]);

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
    setAuthTab('login');
    setPwEmail('');
    setPwPassword('');
    setPwUsername('');
    setOtpStep(1);
    setOtpEmail('');
    setOtpUsername('');
    setOtpCode('');
    setOtpResendIn(0);
  }, [setShowAuthModal, setLoading, setError]);

  const finishAuthSuccess = useCallback(
    async (data: AuthUser) => {
      setUser(data);
      handleCloseAuthModal();
      const callbackUrl = getSafeCallbackPath();
      if (callbackUrl) {
        window.location.href = callbackUrl;
      } else {
        window.location.reload();
      }
    },
    [getSafeCallbackPath, setUser, handleCloseAuthModal],
  );

  const loadUserAfterAuth = useCallback(async (): Promise<AuthUser | null> => {
    const meRes = await fetch('/api/auth/me', { credentials: 'include' });
    if (!meRes.ok) return null;
    const me = (await meRes.json()) as {
      id?: string;
      email?: string | null;
      username?: string;
      tokens?: number;
      is_admin?: boolean;
      avatar_url?: string | null;
    };
    if (!me.id) return null;
    return {
      user_id: me.id,
      email: me.email || '',
      username: me.username || '',
      tokens: typeof me.tokens === 'number' ? me.tokens : 0,
      is_admin: Boolean(me.is_admin),
      avatar_url: me.avatar_url ?? undefined,
    };
  }, []);

  const handlePasswordLogin = useCallback(async () => {
    setError('');
    if (!pwEmail.trim() || !pwPassword) {
      setError('Введите email и пароль');
      return;
    }
    setLoading(true);
    try {
      const data = await login(pwEmail.trim(), pwPassword);
      const me = await loadUserAfterAuth();
      await finishAuthSuccess({
        user_id: data.user_id,
        email: data.email,
        username: data.username,
        tokens: data.tokens,
        is_admin: me?.is_admin ?? data.is_admin,
        avatar_url: me?.avatar_url ?? data.avatar_url ?? undefined,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  }, [pwEmail, pwPassword, loadUserAfterAuth, finishAuthSuccess, setLoading, setError]);

  const handlePasswordRegister = useCallback(async () => {
    setError('');
    const email = pwEmail.trim();
    if (!email || !pwPassword || !pwUsername.trim()) {
      setError('Заполните email, пароль и имя');
      return;
    }
    if (!isRuProviderEmail(email)) {
      setError(RU_EMAIL_ERROR);
      return;
    }
    if (pwPassword.length < 8) {
      setError('Пароль должен быть не короче 8 символов');
      return;
    }
    if (pwUsername.trim().length < 2) {
      setError('Имя должно содержать минимум 2 символа');
      return;
    }
    setLoading(true);
    try {
      const data = await register(email, pwPassword, pwUsername.trim());
      const me = await loadUserAfterAuth();
      await finishAuthSuccess({
        user_id: data.user_id,
        email: data.email,
        username: data.username,
        tokens: data.tokens,
        is_admin: me?.is_admin ?? data.is_admin,
        avatar_url: me?.avatar_url ?? data.avatar_url ?? undefined,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось зарегистрироваться');
    } finally {
      setLoading(false);
    }
  }, [pwEmail, pwPassword, pwUsername, loadUserAfterAuth, finishAuthSuccess, setLoading, setError]);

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
        const callbackArr = getSafeCallbackPath();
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
    [otpEmail, otpUsername, getSafeCallbackPath, setUser, setLoading, setError, handleCloseAuthModal],
  );

  const handleSendOtp = useCallback(async () => {
    setError('');
    const email = otpEmail.trim();
    if (!email) {
      setError('Введите email');
      return;
    }
    if (!isRuProviderEmail(email)) {
      setError(RU_EMAIL_ERROR);
      return;
    }
    setLoading(true);
    try {
      await sendOtpEmail(email);
      setOtpStep(2);
      setOtpResendIn(60);
      setOtpCode('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось отправить код');
    } finally {
      setLoading(false);
    }
  }, [otpEmail, setLoading, setError]);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
    setMobileMenuOpen(false);
    window.location.reload();
  }, [setUser, setMobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-copper/30 bg-background/95 backdrop-blur-xl">
        <div className="container mx-auto pl-1 pr-4">
          <div className="flex h-16 md:h-18 items-center justify-between">
            {/* Left: профиль (desktop) */}
            <div className="hidden md:flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
              {user ? (
                <>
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
                </>
              ) : null}
            </div>

            {/* Center: Logo + Nav */}
            <div className="flex items-center gap-6 md:gap-8 justify-start">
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
                  Создать ПРОМПТ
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

            {/* Right: добавить промпт, вход/выход, тема, меню */}
            <div className="flex items-center justify-end gap-2 sm:gap-3 ml-auto">
              <Link
                href="/submit"
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-all shrink-0"
              >
                + Добавить промпт
              </Link>
              {user ? (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-primary/30 bg-card text-xs sm:text-sm font-semibold text-foreground/90 hover:text-foreground transition-colors shrink-0"
                >
                  <LogOut size={14} className="shrink-0" />
                  <span className="hidden sm:inline">Выйти из аккаунта</span>
                  <span className="sm:hidden">Выйти</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenAuthModal}
                  className="flex items-center px-2.5 sm:px-3 py-2 rounded-lg bg-card hover:bg-card/80 text-xs sm:text-sm font-semibold text-foreground border border-primary/30 transition-colors shrink-0 whitespace-nowrap"
                >
                  <span className="hidden sm:inline">Войти в аккаунт</span>
                  <span className="sm:hidden">Войти</span>
                </button>
              )}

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
                  ) : null}
                  <Link
                    href="/my-prompt"
                    className="block w-full px-4 py-3 text-base font-bold text-foreground hover:bg-copper/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Создать ПРОМПТ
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

            <div className="text-center mb-4">
              <span className="text-5xl mb-4 inline-block">📖</span>
              <h2 className="text-2xl font-cinzel font-bold text-foreground mb-2">
                Вход в Гримуар
              </h2>
              <p className="text-muted-foreground font-crimson text-sm">
                {authTab === 'otp'
                  ? 'Код на email — без пароля. Новый аккаунт создаётся после подтверждения почты.'
                  : authTab === 'register'
                    ? 'Регистрация по email и паролю. Только российские почты.'
                    : 'Войдите по email и паролю.'}
              </p>
            </div>

            <div className="flex rounded-lg border border-primary/30 overflow-hidden mb-4">
              {(['login', 'register', 'otp'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setAuthTab(tab);
                    setError('');
                  }}
                  className={`flex-1 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    authTab === tab
                      ? 'bg-primary text-white'
                      : 'bg-background/50 text-foreground/70 hover:text-foreground'
                  }`}
                >
                  {tab === 'login' ? 'Вход' : tab === 'register' ? 'Регистрация' : 'Код на email'}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {authTab === 'login' && (
                <>
                  <input
                    value={pwEmail}
                    onChange={(e) => setPwEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                    autoComplete="email"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  <input
                    value={pwPassword}
                    onChange={(e) => setPwPassword(e.target.value)}
                    placeholder="Пароль"
                    type="password"
                    autoComplete="current-password"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <button
                    type="button"
                    onClick={() => void handlePasswordLogin()}
                    disabled={loading || !pwEmail.trim() || !pwPassword}
                    className="w-full py-3 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Вход...' : 'Войти'}
                  </button>
                </>
              )}

              {authTab === 'register' && (
                <>
                  <input
                    value={pwEmail}
                    onChange={(e) => setPwEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                    autoComplete="email"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  <input
                    value={pwUsername}
                    onChange={(e) => setPwUsername(e.target.value)}
                    placeholder="Имя"
                    autoComplete="username"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  <input
                    value={pwPassword}
                    onChange={(e) => setPwPassword(e.target.value)}
                    placeholder="Пароль (мин. 8 символов)"
                    type="password"
                    autoComplete="new-password"
                    className="w-full px-4 py-3 rounded-lg bg-background border border-primary/30 text-foreground outline-none focus:border-primary"
                  />
                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <button
                    type="button"
                    onClick={() => void handlePasswordRegister()}
                    disabled={loading || !pwEmail.trim() || !pwPassword || !pwUsername.trim()}
                    className="w-full py-3 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Создание...' : 'Создать аккаунт'}
                  </button>
                </>
              )}

              {authTab === 'otp' && otpStep === 1 && (
                <>
                  <input
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                    autoComplete="email"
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

              {authTab === 'otp' && otpStep === 2 && (
                <>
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
                const me = await loadUserAfterAuth();
                if (!me) {
                  setError('Вошли через VK, но не удалось загрузить профиль');
                  return;
                }
                await finishAuthSuccess(me);
              }}
            />
          </motion.div>
        </div>
      )}
    </>
  );
}
