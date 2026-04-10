/**
 * Утилиты для работы с изображениями.
 *
 * Путь /uploads/... проксируется через Next.js rewrites к бэкенду,
 * поэтому не нужно указывать абсолютный URL — браузер загружает
 * изображения с того же домена, а Next.js перенаправляет к API.
 */

/**
 * Заглушка для текстовых промптов и пустого превью.
 * Файл лежит на API в `uploads/`; фронт отдаёт `/uploads/...` (rewrite в next.config).
 */
export const TEXT_PROMPT_FEED_PLACEHOLDER =
  '/uploads/photo_5368331940727034925_w.jpg';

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
 * Основной URL превью для карточки: обложка или пример результата.
 */
export function resolvePrimaryPreviewUrl(
  previewUrl: string | null | undefined,
  resultImageUrl: string | null | undefined,
  mediaType: string,
): string | undefined {
  const p = previewUrl?.trim() ? String(previewUrl).trim() : '';
  const r = resultImageUrl?.trim() ? String(resultImageUrl).trim() : '';
  if (mediaType === 'text') {
    return p || undefined;
  }
  return p || r || undefined;
}

/**
 * URL превью для карточек ленты и модалок.
 */
export function getFeedPreviewUrl(
  previewUrl: string | null | undefined,
  mediaType: string,
  resultImageUrl?: string | null | undefined,
): string {
  const primary = resolvePrimaryPreviewUrl(previewUrl, resultImageUrl, mediaType);
  if (mediaType === 'text') {
    if (primary) {
      return getImageUrl(primary);
    }
    return TEXT_PROMPT_FEED_PLACEHOLDER;
  }
  return getImageUrl(primary);
}

export function isFeedBrainPlaceholder(src: string): boolean {
  if (!src) {
    return false;
  }
  if (src === TEXT_PROMPT_FEED_PLACEHOLDER) {
    return true;
  }
  // Старый SVG, полный URL к upload или только имя файла.
  return (
    src.includes('text-prompt-placeholder') ||
    src.includes('photo_5368331940727034925_w.jpg')
  );
}
