/**
 * Утилиты для работы с изображениями.
 *
 * Путь /uploads/... проксируется через Next.js rewrites к бэкенду,
 * поэтому не нужно указывать абсолютный URL — браузер загружает
 * изображения с того же домена, а Next.js перенаправляет к API.
 */

/** Заглушка для текстовых промптов и пустого превью (файл в `public/images/`). */
export const TEXT_PROMPT_FEED_PLACEHOLDER = '/images/text-prompt-placeholder.svg';

const FALLBACK_IMAGE = TEXT_PROMPT_FEED_PLACEHOLDER;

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

/**
 * URL превью для карточек ленты: текстовые промпты всегда с заглушкой.
 */
export function getFeedPreviewUrl(
  previewUrl: string | null | undefined,
  mediaType: string,
): string {
  if (mediaType === 'text') {
    return TEXT_PROMPT_FEED_PLACEHOLDER;
  }
  return getImageUrl(previewUrl);
}

export function isFeedBrainPlaceholder(src: string): boolean {
  return (
    src === TEXT_PROMPT_FEED_PLACEHOLDER ||
    src.includes('text-prompt-placeholder')
  );
}
