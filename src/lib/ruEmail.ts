/** Client-side mirror of magikbook-api/src/validation/ru_email.py allowlist. */

export const RU_EMAIL_ERROR =
  'Регистрация доступна только с российскими почтовиками (mail.ru, yandex.ru, rambler.ru и др.)';

const RU_EMAIL_DOMAINS = new Set([
  'mail.ru',
  'inbox.ru',
  'bk.ru',
  'list.ru',
  'internet.ru',
  'yandex.ru',
  'ya.ru',
  'rambler.ru',
  'lenta.ru',
  'ro.ru',
  'myrambler.ru',
  'autorambler.ru',
]);

export function isRuProviderEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const at = normalized.lastIndexOf('@');
  if (at < 0) return false;
  const domain = normalized.slice(at + 1);
  return RU_EMAIL_DOMAINS.has(domain);
}
