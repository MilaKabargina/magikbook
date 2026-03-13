export type AuthUser = {
  user_id: string;
  email: string;
  username: string;
  tokens: number;
  referral_code?: string;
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

export async function googleLogin(): Promise<{ access_token: string } & AuthUser> {
  // Open Google OAuth popup
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  
  const popup = window.open(
    '/api/auth/google',
    'Google Login',
    `width=${width},height=${height},left=${left},top=${top},popup=1`
  );

  return new Promise((resolve, reject) => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data?.type === 'oauth_success') {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        setToken(event.data.access_token);
        resolve(event.data);
      } else if (event.data?.type === 'oauth_error') {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        reject(new Error(event.data.error || 'Google login failed'));
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Timeout after 5 minutes
    setTimeout(() => {
      window.removeEventListener('message', handleMessage);
      popup?.close();
      reject(new Error('Login timeout'));
    }, 300000);
  });
}

export async function vkLogin(): Promise<{ access_token: string } & AuthUser> {
  // Open VK ID OAuth popup
  const width = 500;
  const height = 600;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  
  const popup = window.open(
    '/api/auth/vk',
    'VK Login',
    `width=${width},height=${height},left=${left},top=${top},popup=1`
  );

  return new Promise((resolve, reject) => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data?.type === 'oauth_success') {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        setToken(event.data.access_token);
        resolve(event.data);
      } else if (event.data?.type === 'oauth_error') {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        reject(new Error(event.data.error || 'VK login failed'));
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Timeout after 5 minutes
    setTimeout(() => {
      window.removeEventListener('message', handleMessage);
      popup?.close();
      reject(new Error('Login timeout'));
    }, 300000);
  });
}

export function removeToken(): void {
  // Migrated to HttpOnly cookies
}
