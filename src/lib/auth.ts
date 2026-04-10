export type AuthUser = {
  user_id: string;
  email: string;
  username: string;
  tokens: number;
  referral_code?: string;
  is_admin?: boolean;
  /** Локальный URL (/uploads/...) или внешний (OAuth). */
  avatar_url?: string | null;
};

const TOKEN_KEY = 'magikbook_token';

export function getToken(): string | null {
  return null; // Migrated to HttpOnly cookies
}

export function setToken(token: string): void {
  // Migrated to HttpOnly cookies
}

export async function logout(): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch (err) {
    console.error('Backend logout failed', err);
  }
}

export function getUserFromToken(): { sub?: string; exp?: number } | null {
  return null; // Migrated to HttpOnly cookies
}

export async function login(email: string, password: string): Promise<{ access_token: string } & AuthUser> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Login failed' }));
    throw new Error(error.detail || error.error || 'Login failed');
  }
  const data = await res.json();
  setToken(data.access_token);
  return data;
}

export async function sendOtpEmail(email: string): Promise<{ status: string; message: string }> {
  const res = await fetch('/api/auth/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Не удалось отправить код' }));
    throw new Error(typeof error.detail === 'string' ? error.detail : 'Не удалось отправить код');
  }
  return res.json();
}

export async function verifyOtp(
  email: string,
  code: string,
  username?: string,
): Promise<
  { access_token: string; is_admin?: boolean; avatar_url?: string | null } & AuthUser
> {
  const res = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, code, username: username || undefined }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Код неверный или истёк' }));
    throw new Error(typeof error.detail === 'string' ? error.detail : 'Код неверный или истёк');
  }
  const data = await res.json();
  setToken(data.access_token);
  return data;
}

export async function register(email: string, password: string, username: string, referralCode?: string): Promise<{ access_token: string } & AuthUser> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, username, referral_code: referralCode }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Register failed' }));
    throw new Error(error.detail || error.error || 'Register failed');
  }
  const data = await res.json();
  setToken(data.access_token);
  return data;
}

export async function telegramLogin(telegramData: {
  id: number;
  first_name: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}): Promise<{ access_token: string } & AuthUser> {
  const res = await fetch('/api/auth/telegram', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(telegramData),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Telegram login failed' }));
    throw new Error(error.detail || error.error || 'Telegram login failed');
  }
  const data = await res.json();
  setToken(data.access_token);
  return data;
}

async function fetchUserAfterOAuth(): Promise<{ access_token: string } & AuthUser> {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (!res.ok) throw new Error('Failed to get user data after OAuth');
  const data = await res.json();
  return {
    access_token: '',
    user_id: data.id,
    email: data.email || '',
    username: data.username,
    tokens: data.tokens,
    referral_code: data.referral_code,
  };
}

function openOAuthPopup(url: string, title: string): Promise<{ access_token: string } & AuthUser> {
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;

  const popup = window.open(url, title, `width=${width},height=${height},left=${left},top=${top},popup=1`);

  return new Promise((resolve, reject) => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === 'oauth_success') {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        // Cookie is already set by the callback — fetch user data from /api/auth/me
        try {
          const user = await fetchUserAfterOAuth();
          resolve(user);
        } catch (e) {
          reject(e);
        }
      } else if (event.data?.type === 'oauth_error') {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        reject(new Error(event.data.error || 'OAuth login failed'));
      }
    };

    window.addEventListener('message', handleMessage);

    setTimeout(() => {
      window.removeEventListener('message', handleMessage);
      popup?.close();
      reject(new Error('Login timeout'));
    }, 300000);
  });
}

export async function googleLogin(): Promise<{ access_token: string } & AuthUser> {
  return openOAuthPopup('/api/auth/google', 'Google Login');
}

export async function vkLogin(): Promise<{ access_token: string } & AuthUser> {
  return openOAuthPopup('/api/auth/vk', 'VK Login');
}

export function removeToken(): void {
  // Migrated to HttpOnly cookies
}
