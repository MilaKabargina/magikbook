export type PromptType = 'text' | 'image' | 'video';
export type ModelType = 'midjourney' | 'sdxl' | 'dalle' | 'chatgpt' | 'claude' | 'gemini';
export type StyleType = 'formal' | 'sarcastic' | 'magic' | 'friendly';

export interface Category {
  slug: string;
  emoji: string;
  title: string;
  description?: string;
  type: PromptType;
  isB2B?: boolean;
}

export interface CategoryGroup {
  name: string;
  categories: Category[];
}

/**
 * Единственный интерфейс промпта — поля как отдаёт бэкенд.
 * Используется для всех типов промптов (текст, изображение, видео).
 */
export interface Prompt {
  id: string;
  title: string;
  prompt_text: string;
  preview_url?: string;
  media_type: PromptType;
  category: string;
  variables?: string[];
  targetModels?: string[];
  tone?: string;
  copies: number;
  remixes: number;
  isTrending: boolean;
  isNew: boolean;
  createdAt?: string;
  likes_count: number;
  elo_rating?: number;
  author_id?: string;
  author_username?: string;
  author_avatar_url?: string;
  battle_wins?: number;
  battle_total_votes?: number;
  win_percentage?: number;
  // Новые поля для виральности и монетизации
  result_example?: string;
  result_image_url?: string;
  affiliate_links?: Record<string, string>;
  /** Видео VK: owner/video id для превью и ссылки на vk.com. */
  vkVideoOwnerId?: number | null;
  vkVideoId?: number | null;
  vkVideoHash?: string | null;
  vk_video_owner_id?: number | null;
  vk_video_id?: number | null;
  vk_video_hash?: string | null;
}

/**
 * TextPrompt — алиас для обратной совместимости с TextPromptCard.
 * Добавляем вычисляемые поля promptText (camelCase) и likes как readonly.
 */
export interface TextPrompt extends Prompt {
  /** Алиас для prompt_text — для совместимости с существующим кодом */
  readonly promptText: string;
  /** Алиас для likes_count — для совместимости с существующим кодом */
  readonly likes: number;
}

/**
 * FeedItem — промпты в ленте (изображение, видео; при фильтре «всё» — и текст).
 */
export interface FeedItem extends Prompt {
  media_type: 'image' | 'video' | 'text';
  /** Доп. slug'и для бейджей в ленте (если один — всё равно массив из category). */
  categories?: string[];
}

// Запрос генерации промпта
export interface GenerateRequest {
  category: string;
  model: string;
  style: string;
  input: string;
}

export interface GenerateResponse {
  prompt: string;
  creditsLeft: number;
}

// Статистика сайта
export interface SiteStats {
  text_count: number;
  image_count: number;
  total_count: number;
}

// Данные главной страницы — добавляем stats
export interface HomepageData {
  trending_text: Prompt[];
  trending_media: Prompt[];
  daily_prompt: Prompt | null;
  stats: SiteStats;
}

export interface FeedResponse {
  prompts: Prompt[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface BattlePair {
  prompts: Array<{
    id: string;
    title: string;
    prompt_text: string;
    preview_url?: string;
    category: string;
    elo_rating?: number;
  }>;
}

export interface BattleVoteRequest {
  winner_id: string;
  loser_id: string;
}

// Расширяем PublishPromptRequest — добавляем новые поля
export interface PublishPromptRequest {
  title: string;
  prompt_text: string;
  category: string;
  media_type?: PromptType;
  preview_url?: string;
  result_example?: string;
  result_image_url?: string;
}

export interface GrimoireResponse {
  prompts: Array<{
    id: string;
    title: string;
    prompt_text: string;
    preview_url?: string;
    media_type: string;
    category: string;
  }>;
}

export interface UserMe {
  id: string;
  email: string;
  username: string;
  tokens: number;
  referral_code?: string;
  is_admin?: boolean;
}

export interface CabinetStats {
  saved_count: number;
  submitted_count: number;
  approved_count: number;
  pending_count: number;
  rejected_count: number;
  total_likes: number;
  total_copies: number;
}

export interface CabinetTopPrompt {
  id: string;
  title: string;
  likes_count: number;
  copies: number;
}

export interface CabinetOverview {
  user: UserMe & { avatar_url?: string; can_claim_bonus: boolean };
  stats: CabinetStats;
  top_prompt: CabinetTopPrompt | null;
}

export interface MyUpload {
  id: string;
  title: string;
  moderation_status: 'pending' | 'approved' | 'rejected' | 'published';
  created_at: string;
  moderated_at?: string | null;
  likes_count: number;
  copies: number;
  preview_url?: string;
  category?: string;
  media_type?: string;
  ai_model?: string;
  elo_rating?: number;
  remixes?: number;
  battle_wins?: number;
  battle_total_votes?: number;
  win_percentage?: number;
}

/** Публичное портфолио автора (ответ API). */
export interface PortfolioApiResponse {
  user: { username: string; avatar_url?: string | null };
  prompts: Prompt[];
}

export interface GrimoireItem extends Prompt {
  // Extended grimoire item if needed
}

export interface DailyBonusResponse {
  status: string;
  message: string;
  tokens: number;
  bonus: number;
}

export interface SponsorChannelInfo {
  channel_username: string;
  channel_url: string;
  invite_url: string;
  reward_mana: number;
  description: string;
}

// OG мета от бэкенда
export interface OgMeta {
  title: string;
  description: string;
  image?: string;
  category: string;
  media_type: string;
  prompt_id: string;
}
