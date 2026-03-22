/**
 * Утилиты для работы с изображениями.
 *
 * Путь /uploads/... проксируется через Next.js rewrites к бэкенду,
 * поэтому не нужно указывать абсолютный URL — браузер загружает
 * изображения с того же домена, а Next.js перенаправляет к API.
 */

const FALLBACK_IMAGE = '/magik-book-bg.png';

export function getImageUrl(previewUrl: string | null | undefined): string {
  if (!previewUrl) {
    return FALLBACK_IMAGE;
  }

  if (previewUrl.startsWith('http://') || previewUrl.startsWith('https://')) {
    return previewUrl;
  }

  // Относительный путь (/uploads/xxx.png или uploads/xxx.png) —
  // Next.js rewrites проксирует /uploads/* к бэкенду автоматически.
  if (previewUrl.startsWith('/')) {
    return previewUrl;
  }

  return `/${previewUrl}`;
}
