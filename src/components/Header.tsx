'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { BookOpen, LogOut, Menu, X } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  getToken,
  getUserFromToken,
  login,
  logout,
  register,
  sendOtpEmail,
  telegramLogin,
  googleLogin,
  vkLogin,
  verifyOtp,
  type AuthUser,
} from '@/lib/auth';
import { TelegramLoginWidget, type TelegramUser } from '@/components/TelegramLoginWidget';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showTelegramButton, setShowTelegramButton] = useState(true);

  return (
    <Suspense fallback={<div className="h-16 md:h-18 border-b border-[#b87333]/30 bg-[#0d0118]/95" />}>
      <HeaderContent
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        showAuthModal={showAuthModal}
        setShowAuthModal={setShowAuthModal}
        isRegisterMode={isRegisterMode}
        setIsRegisterMode={setIsRegisterMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        username={username}
        setUsername={setUsername}
        referralCode={referralCode}
        setReferralCode={setReferralCode}
        loading={loading}
        setLoading={setLoading}
        error={error}
        setError={setError}
        user={user}
        setUser={setUser}
        showTelegramButton={showTelegramButton}
        setShowTelegramButton={setShowTelegramButton}
      />
    </Suspense>
  );
}

function HeaderContent(props: any) {
  const {
    mobileMenuOpen, setMobileMenuOpen,
    showAuthModal, setShowAuthModal,
    isRegisterMode, setIsRegisterMode,
    email, setEmail,
    password, setPassword,
    username, setUsername,
    referralCode, setReferralCode,
    loading, setLoading,
    error, setError,
    user, setUser,
    showTelegramButton, setShowTelegramButton
  } = props;

  const [authTab, setAuthTab] = useState<'password' | 'email'>('password');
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
    setShowTelegramButton(true);
    setLoading(false);
    setError('');
  }, [setShowAuthModal, setShowTelegramButton, setLoading, setError]);

  // Handle Telegram Login
  const handleTelegramAuth = useCallback(async (tgUser: TelegramUser) => {
    setLoading(true);
    setError('');
    try {
      const authUser = await telegramLogin(tgUser);
      setUser(authUser);
      setShowAuthModal(false);
      // Don't hide telegram button permanently - reset for next time
      setShowTelegramButton(true);
      const callback = searchParams.get('callbackUrl');
      if (callback) {
        router.push(callback);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка Telegram авторизации');
    } finally {
      setLoading(false);
    }
  }, [router, searchParams, setShowAuthModal, setUser]);

  // Reset all modal state when closing
  const handleCloseAuthModal = useCallback(() => {
    setShowAuthModal(false);
    setShowTelegramButton(true);
    setLoading(false);
    setError('');
    setEmail('');
    setPassword('');
    setUsername('');
    setReferralCode('');
    setIsRegisterMode(false);
    setAuthTab('password');
    setOtpStep(1);
    setOtpEmail('');
    setOtpUsername('');
    setOtpCode('');
    setOtpResendIn(0);
  }, [setShowAuthModal, setShowTelegramButton, setLoading, setError, setEmail, setPassword, setUsername, setReferralCode, setIsRegisterMode]);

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
        setUser({
          user_id: data.user_id,
          email: data.email,
          username: data.username,
          tokens: data.tokens,
        });
        handleCloseAuthModal();
        const callback = searchParams.get('callbackUrl');
        if (callback) router.push(callback);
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

  const handleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      const authUser = isRegisterMode
        ? await register(email, password, username || email.split('@')[0], referralCode || undefined)
        : await login(email, password);
      setUser(authUser);
      handleCloseAuthModal();

      const callback = searchParams.get('callbackUrl');
      if (callback) {
        router.push(callback);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка авторизации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-[#b87333]/30 bg-[#0d0118]/95 backdrop-blur-xl">
        <div className="container mx-auto px-4">
          <div className="flex h-16 md:h-18 items-center justify-between">
            {/* Left: Login button */}
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  href="/cabinet"
                  className="text-sm text-[#f3e8ff] hover:text-primary transition-colors flex items-center gap-2 bg-[#1a0533] px-3 py-1.5 rounded-lg border border-primary/20"
                >
                  <BookOpen size={14} />
                  <span>{user.username}</span>
                  <span className="text-[#b87333] font-bold">⚡ {user.tokens}</span>
                </Link>
                <button
                  onClick={async () => {
                    await logout();
                    setUser(null);
                    window.location.reload();
                  }}
                  className="text-sm text-[#f3e8ff]/70 hover:text-[#f3e8ff] transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={handleOpenAuthModal}
                className="text-sm text-[#f3e8ff]/70 hover:text-[#f3e8ff] transition-colors hidden md:block"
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
                  href="/my-prompt"
                  className="text-sm font-bold text-[#f3e8ff] hover:text-[#b87333] transition-colors uppercase tracking-wide"
                >
                  Свой ПРОМПТ
                </Link>
                <Link
                  href="/categories"
                  className="text-sm font-bold text-[#f3e8ff] hover:text-[#b87333] transition-colors uppercase tracking-wide"
                >
                  Категории
                </Link>
                <Link
                  href="/ritual"
                  className="text-sm font-bold text-[#f3e8ff] hover:text-[#b87333] transition-colors uppercase tracking-wide"
                >
                  Ритуал
                </Link>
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

              {/* Mobile menu button */}
              <button
                type="button"
                className="md:hidden p-2 text-[#f3e8ff] hover:text-[#b87333] bg-[#1a0533] rounded-lg"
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
                className="md:hidden py-4 border-t border-[#b87333]/30"
              >
                <div className="flex flex-col gap-2">
                  {user ? (
                    <Link
                      href="/cabinet"
                      className="px-4 py-3 text-base text-[#f3e8ff] hover:bg-[#b87333]/20 rounded-lg transition-colors text-left flex items-center gap-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <BookOpen size={16} />
                      Кабинет: {user.username}
                      <span className="text-[#b87333] font-bold ml-auto">⚡ {user.tokens}</span>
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
                    href="/feed"
                    className="block w-full px-4 py-3 text-base font-bold text-[#f3e8ff] hover:bg-[#b87333]/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    🔥 Лента
                  </Link>
                  <Link
                    href="/my-prompt"
                    className="block w-full px-4 py-3 text-base font-bold text-[#f3e8ff] hover:bg-[#b87333]/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Свой ПРОМПТ
                  </Link>
                  <Link
                    href="/categories"
                    className="block w-full px-4 py-3 text-base font-bold text-[#f3e8ff] hover:bg-[#b87333]/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Категории
                  </Link>
                  <Link
                    href="/grimoire"
                    className="block w-full px-4 py-3 text-base font-bold text-[#f3e8ff] hover:bg-[#b87333]/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    📖 Мой Гримуар
                  </Link>
                  <Link
                    href="/ritual"
                    className="block w-full px-4 py-3 text-base font-bold text-[#f3e8ff] hover:bg-[#b87333]/20 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Ритуал
                  </Link>
                  <Link
                    href="/submit"
                    className="mx-4 mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-primary/50 text-[#f3e8ff] font-bold text-base transition-all hover:bg-primary/10"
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
                      className="mx-4 mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1a0533] text-white font-bold text-base transition-all border border-primary/40"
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
            className="relative w-full max-w-md mx-4 p-8 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52] border-2 border-primary/50 glow-purple"
          >
            <button
              onClick={handleCloseAuthModal}
              className="absolute top-4 right-4 text-[#f3e8ff]/50 hover:text-[#f3e8ff]"
            >
              <X size={24} />
            </button>

            <div className="text-center mb-6">
              <span className="text-5xl mb-4 inline-block">📖</span>
              <h2 className="text-2xl font-cinzel font-bold text-[#f3e8ff] mb-2">
                {isRegisterMode ? 'Создать аккаунт' : 'Вход в Гримуар'}
              </h2>
              <p className="text-muted-foreground font-crimson">
                {isRegisterMode ? 'Регистрация откроет доступ к лайкам и публикации' : 'Войди, чтобы сохранять и публиковать'}
              </p>
            </div>

            <div className="flex gap-1 p-1 mb-4 rounded-xl bg-[#0d0118] border border-primary/30">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('password');
                  setError('');
                }}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
                  authTab === 'password'
                    ? 'bg-primary/30 text-[#f3e8ff]'
                    : 'text-[#f3e8ff]/60 hover:text-[#f3e8ff]'
                }`}
              >
                Пароль
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('email');
                  setError('');
                  setOtpStep(1);
                }}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
                  authTab === 'email'
                    ? 'bg-primary/30 text-[#f3e8ff]'
                    : 'text-[#f3e8ff]/60 hover:text-[#f3e8ff]'
                }`}
              >
                Почта
              </button>
            </div>

            <div className="space-y-3">
              {authTab === 'password' && (
                <>
                  {isRegisterMode && (
                    <>
                      <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Имя пользователя"
                        className="w-full px-4 py-3 rounded-lg bg-[#0d0118] border border-primary/30 text-[#f3e8ff] outline-none focus:border-primary"
                      />
                      <input
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                        placeholder="Реферальный код (опционально)"
                        className="w-full px-4 py-3 rounded-lg bg-[#0d0118] border border-primary/30 text-[#f3e8ff] outline-none focus:border-primary"
                      />
                    </>
                  )}
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                    className="w-full px-4 py-3 rounded-lg bg-[#0d0118] border border-primary/30 text-[#f3e8ff] outline-none focus:border-primary"
                  />
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Пароль"
                    type="password"
                    className="w-full px-4 py-3 rounded-lg bg-[#0d0118] border border-primary/30 text-[#f3e8ff] outline-none focus:border-primary"
                  />
                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <button
                    onClick={handleAuth}
                    disabled={loading || !email || !password || (isRegisterMode && !username)}
                    className="w-full py-3 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Подождите...' : isRegisterMode ? 'Зарегистрироваться' : 'Войти'}
                  </button>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-primary/30" />
                    </div>
                    <div className="relative flex justify-center">
                      <span className="px-2 bg-[#1a0533] text-xs text-[#f3e8ff]/50">или</span>
                    </div>
                  </div>

                  {showTelegramButton && (
                    <TelegramLoginWidget
                      botName="magikbook_bot"
                      onAuth={handleTelegramAuth}
                      buttonSize="large"
                      lang="ru"
                      requestAccess="write"
                      uniqueId="header-auth"
                    />
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        setLoading(true);
                        setError('');
                        try {
                          const authUser = await googleLogin();
                          setUser(authUser);
                          handleCloseAuthModal();
                          const callback = searchParams.get('callbackUrl');
                          if (callback) router.push(callback);
                        } catch (e) {
                          setError(e instanceof Error ? e.message : 'Ошибка Google авторизации');
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-white hover:bg-gray-100 text-gray-800 font-medium transition-all disabled:opacity-50"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      Google
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setLoading(true);
                        setError('');
                        try {
                          const authUser = await vkLogin();
                          setUser(authUser);
                          handleCloseAuthModal();
                          const callback = searchParams.get('callbackUrl');
                          if (callback) router.push(callback);
                        } catch (e) {
                          setError(e instanceof Error ? e.message : 'Ошибка VK авторизации');
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#0077FF] hover:bg-[#0066DD] text-white font-medium transition-all disabled:opacity-50"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15.684 0H8.316C1.592 0 0 1.592 0 8.316v7.368C0 22.408 1.592 24 8.316 24h7.368C22.408 24 24 22.408 24 15.684V8.316C24 1.592 22.408 0 15.684 0zm3.692 17.123h-1.744c-.66 0-.862-.523-2.049-1.714-1.033-1.033-1.49-1.171-1.744-1.171-.356 0-.458.102-.458.593v1.575c0 .424-.135.678-1.253.678-1.846 0-3.896-1.118-5.335-3.202C4.624 10.857 4 8.673 4 8.231c0-.254.102-.491.593-.491h1.744c.44 0 .61.203.78.677.863 2.049 2.303 3.846 2.896 3.846.22 0 .322-.102.322-.66V9.721c-.068-1.186-.695-1.287-.695-1.71 0-.203.17-.407.44-.407h2.744c.373 0 .508.203.508.643v3.473c0 .372.17.508.271.508.22 0 .407-.136.813-.542 1.254-1.406 2.151-3.574 2.151-3.574.119-.254.305-.491.745-.491h1.744c.525 0 .644.27.525.643-.22 1.017-2.354 4.031-2.354 4.031-.186.305-.254.44 0 .78.186.254.796.779 1.202 1.253.745.847 1.32 1.558 1.473 2.049.17.475-.085.72-.576.72z" />
                      </svg>
                      VK ID
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsRegisterMode(!isRegisterMode)}
                    className="w-full py-2 text-sm text-[#f3e8ff]/80 hover:text-[#f3e8ff]"
                  >
                    {isRegisterMode ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
                  </button>
                </>
              )}

              {authTab === 'email' && otpStep === 1 && (
                <>
                  <input
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    placeholder="Email"
                    type="email"
                    className="w-full px-4 py-3 rounded-lg bg-[#0d0118] border border-primary/30 text-[#f3e8ff] outline-none focus:border-primary"
                  />
                  <input
                    value={otpUsername}
                    onChange={(e) => setOtpUsername(e.target.value)}
                    placeholder="Имя (если новый аккаунт)"
                    className="w-full px-4 py-3 rounded-lg bg-[#0d0118] border border-primary/30 text-[#f3e8ff] outline-none focus:border-primary"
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

              {authTab === 'email' && otpStep === 2 && (
                <>
                  <p className="text-sm text-center text-[#f3e8ff]/70">
                    Код отправлен на <span className="text-primary font-bold">{otpEmail}</span>
                  </p>
                  <p className="text-xs text-center text-[#f3e8ff]/50">Введите 6-значный код из письма</p>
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
                      className="w-full px-4 py-4 rounded-xl bg-[#0d0118] border border-primary/40 text-[#f3e8ff] text-center text-2xl font-mono tracking-[0.4em] outline-none focus:border-primary"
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
                    className="w-full py-2 text-sm text-[#f3e8ff]/70 hover:text-[#f3e8ff] disabled:opacity-40"
                  >
                    {otpResendIn > 0 ? `Отправить снова через ${otpResendIn} с` : 'Отправить код повторно'}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
