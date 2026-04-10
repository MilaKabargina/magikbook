/**
 * Встраивание видео ВК (аналог YouTube embed).
 * @see https://dev.vk.com/widgets/video
 */
export function buildVkVideoEmbedUrl(
  ownerId: number,
  videoId: number,
  hash?: string | null,
): string {
  const q = new URLSearchParams();
  q.set('oid', String(ownerId));
  q.set('id', String(videoId));
  q.set('hd', '2');
  q.set('autoplay', '0');
  if (hash && hash.trim()) {
    q.set('hash', hash.trim());
  }
  return `https://vk.com/video_ext.php?${q.toString()}`;
}

/**
 * Прямая ссылка на страницу видео VK (открывается в приложении или веб-плеере).
 * Формат: `https://vk.com/video{owner_id}_{video_id}` (owner_id со знаком, например -221274380).
 */
export function buildVkVideoWatchUrl(ownerId: number, videoId: number): string {
  return `https://vk.com/video${ownerId}_${videoId}`;
}

export function hasVkVideoEmbed(
  mediaType: string,
  ownerId?: number | null,
  videoId?: number | null,
): boolean {
  return (
    mediaType === 'video' &&
    ownerId != null &&
    !Number.isNaN(Number(ownerId)) &&
    videoId != null &&
    !Number.isNaN(Number(videoId))
  );
}

/** Нормализует поля из API (camelCase или snake_case). */
export function getVkVideoEmbedFields(item: {
  media_type?: string;
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  vkVideoHash?: string | null;
  vk_video_owner_id?: number | null;
  vk_video_id?: number | null;
  vk_video_hash?: string | null;
}): {
  ownerId: number | undefined;
  videoId: number | undefined;
  hash: string | null | undefined;
} {
  const ownerId =
    item.vkVideoOwnerId ??
    item.vk_video_owner_id ??
    undefined;
  const videoId =
    item.vkVideoId ??
    item.vk_video_id ??
    undefined;
  const hash = item.vkVideoHash ?? item.vk_video_hash ?? undefined;
  return {
    ownerId: ownerId != null ? Number(ownerId) : undefined,
    videoId: videoId != null ? Number(videoId) : undefined,
    hash: hash ?? null,
  };
}
