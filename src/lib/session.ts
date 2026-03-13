const SESSION_KEY = 'magikbook_session_token';

function generateToken(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function getSessionToken(): string {
  if (typeof window === 'undefined') return 'server-session';
  const existing = localStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const token = generateToken();
  localStorage.setItem(SESSION_KEY, token);
  return token;
}
