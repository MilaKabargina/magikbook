import type { CabinetStats, MyUpload } from '@/types';

/**
 * Агрегирует счётчики кабинета по списку загрузок пользователя (my-uploads).
 */
export function cabinetStatsFromMyUploads(list: MyUpload[]): Partial<CabinetStats> {
  if (list.length === 0) {
    return {
      submitted_count: 0,
      approved_count: 0,
      pending_count: 0,
      rejected_count: 0,
      total_likes: 0,
      total_copies: 0,
    };
  }
  const approved = list.filter((p) => p.moderation_status === 'approved').length;
  const pending = list.filter((p) => p.moderation_status === 'pending').length;
  const rejected = list.filter((p) => p.moderation_status === 'rejected').length;
  const published = list.filter((p) => p.moderation_status === 'published').length;
  const totalLikes = list.reduce((sum, p) => sum + (p.likes_count || 0), 0);
  const totalCopies = list.reduce((sum, p) => sum + (p.copies || 0), 0);
  return {
    submitted_count: list.length,
    approved_count: approved + published,
    pending_count: pending,
    rejected_count: rejected,
    total_likes: totalLikes,
    total_copies: totalCopies,
  };
}
