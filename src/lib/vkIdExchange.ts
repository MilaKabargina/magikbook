/**
 * Ответ VKID.Auth.exchangeCode — поле access_token может быть на верхнем уровне или вложено.
 */
export function getAccessTokenFromVkExchange(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const top = d.access_token ?? d.accessToken;
  if (typeof top === 'string' && top.length > 0) return top;
  const tokens = d.tokens;
  if (tokens && typeof tokens === 'object') {
    const t = (tokens as Record<string, unknown>).access_token
      ?? (tokens as Record<string, unknown>).accessToken;
    if (typeof t === 'string' && t.length > 0) return t;
  }
  return null;
}

/** Должен совпадать с VK_CLIENT_ID на magikbook-api (одно приложение VK ID). */
export const DEFAULT_VK_APP_ID = '54552604';
