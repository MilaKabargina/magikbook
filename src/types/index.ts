export type PromptType = 'text' | 'image' | 'video';

export interface Category {
  slug: string;
  emoji: string;
  title: string;
  description?: string;
  type: PromptType; // 'text' for ChatGPT prompts, 'image'/'video' for Midjourney/DALL-E
  isB2B?: boolean;
}

export interface CategoryGroup {
  name: string;
  categories: Category[];
}

// Base Prompt interface matching backend schema
export interface Prompt {
  id: string;
  title: string;
  prompt_text: string;
  preview_url?: string;
  media_type: 'text' | 'image' | 'video';
  category: string;
  variables?: string[]; // placeholders like {имя}, {ситуация}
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
}

// Text-based prompts (for ChatGPT, Claude, etc.)
export interface TextPrompt {
  id: string;
  title: string;
  category: string;
  prompt_text: string;
  variables?: string[];
  targetModels?: string[];
  tone?: string;
  likes_count: number;
  copies: number;
  isTrending: boolean;
  isNew: boolean;
}

// Image-based prompts (for Midjourney, DALL-E, etc.)
export interface FeedItem {
  id: string;
  title: string;
  media_type: 'image' | 'video';
  preview_url?: string;
  category: string;
  prompt_text: string;
  targetModels?: string[];
  likes_count: number;
  copies: number;
  remixes: number;
  createdAt?: string;
  isTrending: boolean;
  isNew: boolean;
}

export type ModelType = 'midjourney' | 'sdxl' | 'dalle' | 'chatgpt' | 'claude' | 'gemini';
export type StyleType = 'formal' | 'sarcastic' | 'magic' | 'friendly';

// Generate request matching backend schema
export interface GenerateRequest {
  category: string;
  model: string;  // Backend accepts any string
  style: string;  // Backend accepts any string
  input: string;
}

export interface GenerateResponse {
  prompt: string;
  creditsLeft: number;
}

// Homepage data from backend
export interface HomepageData {
  trending_text: Prompt[];
  trending_media: Prompt[];
  daily_prompt: Prompt | null;
}

// Feed response from backend
export interface FeedResponse {
  prompts: Prompt[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// Battle pair response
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

// Battle vote request
export interface BattleVoteRequest {
  winner_id: string;
  loser_id: string;
}

// Publish prompt request matching backend
export interface PublishPromptRequest {
  title: string;
  prompt_text: string;
  category: string;
  media_type?: 'text' | 'image' | 'video';
  preview_url?: string;
}

// Grimoire (saved prompts) response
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

// User from /api/auth/me
export interface UserMe {
  id: string;
  email: string;
  username: string;
  tokens: number;
  referral_code?: string;
}

// Daily bonus response
export interface DailyBonusResponse {
  status: string;
  message: string;
  tokens: number;
  bonus: number;
}

// Sponsor channel info
export interface SponsorChannelInfo {
  channel_username: string;
  channel_url: string;
  invite_url: string;
  reward_mana: number;
  description: string;
}
