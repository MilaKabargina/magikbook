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

/** Заглушка постера для видео в сетке ленты (без автоплея). */
export const VIDEO_FEED_PLACEHOLDER = '/images/video-feed-placeholder.svg';

const FALLBACK_IMAGE = TEXT_PROMPT_FEED_PLACEHOLDER;

/**
 * Путь похож на видеофайл (mp4/webm/…).
 */
export function isLikelyVideoFileUrl(src: string): boolean {
  if (!src) {
    return false;
  }
  const pathOnly = src.split('?')[0].split('#')[0].toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v|m3u8)$/i.test(pathOnly);
}

/** Режим URL для превью: сетка ленты (только постер) или страница промпта / модалка (можно mp4). */
export type FeedPreviewMode = 'feed' | 'viewer';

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
 * Постер для видео в сетке: картинка из preview/result, иначе заглушка (не mp4 в плитке).
 */
export function getFeedVideoPosterUrl(
  previewUrl: string | null | undefined,
  resultImageUrl: string | null | undefined,
): string {
  const primary = resolvePrimaryPreviewUrl(previewUrl, resultImageUrl, 'video');
  if (!primary) {
    return VIDEO_FEED_PLACEHOLDER;
  }
  if (isLikelyVideoFileUrl(primary)) {
    return VIDEO_FEED_PLACEHOLDER;
  }
  return getImageUrl(primary);
}

/**
 * URL превью для карточек ленты и модалок.
 *
 * @param mode `feed` — видео в сетке только постер; `viewer` — на странице промпта можно отдать URL mp4 для плеера.
 */
export function getFeedPreviewUrl(
  previewUrl: string | null | undefined,
  mediaType: string,
  resultImageUrl?: string | null | undefined,
  mode: FeedPreviewMode = 'feed',
): string {
  if (mediaType === 'text') {
    const primary = resolvePrimaryPreviewUrl(previewUrl, resultImageUrl, 'text');
    if (primary) {
      return getImageUrl(primary);
    }
    return TEXT_PROMPT_FEED_PLACEHOLDER;
  }
  if (mediaType === 'video') {
    if (mode === 'feed') {
      return getFeedVideoPosterUrl(previewUrl, resultImageUrl);
    }
    const primary = resolvePrimaryPreviewUrl(previewUrl, resultImageUrl, 'video');
    if (!primary) {
      return VIDEO_FEED_PLACEHOLDER;
    }
    return getImageUrl(primary);
  }
  const primary = resolvePrimaryPreviewUrl(previewUrl, resultImageUrl, mediaType);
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

export function isVideoFeedPlaceholder(src: string): boolean {
  if (!src) {
    return false;
  }
  if (src === VIDEO_FEED_PLACEHOLDER) {
    return true;
  }
  return src.includes('video-feed-placeholder');
}
