import type { Category, CategoryGroup } from '@/types';

// === TEXT-BASED CATEGORIES (for ChatGPT, Claude) ===
const textCategories: Category[] = [
  { slug: 'excuses', emoji: '🙈', title: 'Отмазки', type: 'text', description: 'Отмазки на все случаи жизни' },
  { slug: 'pickup', emoji: '💘', title: 'Пикап', type: 'text', description: 'Фразы для знакомств' },
  { slug: 'resume', emoji: '📄', title: 'Резюме', type: 'text', description: 'Помощь с резюме и CV', isB2B: true },
  { slug: 'contracts', emoji: '📋', title: 'Договоры', type: 'text', description: 'Проверка договоров', isB2B: true },
  { slug: 'letters', emoji: '✉️', title: 'Письма', type: 'text', description: 'Деловые и личные письма', isB2B: true },
  { slug: 'compliments', emoji: '🌹', title: 'Комплименты', type: 'text', description: 'Красивые комплименты' },
  { slug: 'jokes', emoji: '😂', title: 'Шутки', type: 'text', description: 'Шутки и анекдоты' },
  { slug: 'toasts', emoji: '🥂', title: 'Тосты', type: 'text', description: 'Тосты для праздников' },
  { slug: 'wishes', emoji: '🎁', title: 'Поздравления', type: 'text', description: 'Поздравления на любой случай' },
  { slug: 'apologies', emoji: '🙏', title: 'Извинения', type: 'text', description: 'Как красиво извиниться' },
  { slug: 'motivation', emoji: '💪', title: 'Мотивация', type: 'text', description: 'Мотивирующие речи' },
  { slug: 'stories', emoji: '📖', title: 'Истории', type: 'text', description: 'Сказки и рассказы' },
  { slug: 'poetry', emoji: '🎭', title: 'Стихи', type: 'text', description: 'Стихи на заказ' },
  { slug: 'scripts', emoji: '🎬', title: 'Сценарии', type: 'text', description: 'Сценарии для видео' },
  { slug: 'sms', emoji: '💬', title: 'СМС', type: 'text', description: 'Короткие сообщения' },
  { slug: 'reviews', emoji: '⭐', title: 'Отзывы', type: 'text', description: 'Отзывы и рецензии', isB2B: true },
  { slug: 'speeches', emoji: '🎤', title: 'Речи', type: 'text', description: 'Публичные выступления', isB2B: true },
  { slug: 'breakup', emoji: '💔', title: 'Расставания', type: 'text', description: 'Как расстаться красиво' },
  { slug: 'flirt', emoji: '😏', title: 'Флирт', type: 'text', description: 'Флирт в переписке' },
  { slug: 'negotiation', emoji: '🤝', title: 'Переговоры', type: 'text', description: 'Деловые переговоры', isB2B: true },
];

// === IMAGE-BASED CATEGORIES (for Midjourney, DALL-E) ===
const imageCategories: Category[] = [
  { slug: 'photo', emoji: '📷', title: 'Фото', type: 'image' },
  { slug: 'video', emoji: '🎬', title: 'Видео', type: 'image' },
  { slug: 'portrait', emoji: '🧑‍🎨', title: 'Портрет', type: 'image' },
  { slug: 'avatar', emoji: '👤', title: 'Аватарки', type: 'image' },
  { slug: 'logo', emoji: '🔷', title: 'Логотипы', type: 'image' },
  { slug: 'anime', emoji: '🌸', title: 'Аниме', type: 'image' },
  { slug: 'landscape', emoji: '🌄', title: 'Пейзаж', type: 'image' },
  { slug: '3d', emoji: '🧊', title: '3D', type: 'image' },
  { slug: 'stickers', emoji: '🎴', title: 'Стикеры', type: 'image' },
  { slug: 'interior', emoji: '🛋️', title: 'Интерьер', type: 'image' },
  { slug: 'art', emoji: '🎨', title: 'Арты', type: 'image' },
  { slug: 'pixelart', emoji: '👾', title: 'Пиксельарт', type: 'image' },
  { slug: 'cyberpunk', emoji: '🤖', title: 'Киберпанк', type: 'image' },
  { slug: 'cartoon', emoji: '🐭', title: 'Мультяшные', type: 'image' },
  { slug: 'fantasy', emoji: '🐉', title: 'Фэнтези', type: 'image' },
  { slug: 'postcards', emoji: '💌', title: 'Открытки', type: 'image' },
];

// Holiday categories (both types)
const holidayCategories: Category[] = [
  { slug: 'feb14', emoji: '💘', title: '14 февраля', type: 'image' },
  { slug: 'feb23', emoji: '🎖️', title: '23 февраля', type: 'image' },
  { slug: 'mar8', emoji: '💐', title: '8 марта', type: 'image' },
  { slug: 'newyear', emoji: '🎄', title: 'Новый год', type: 'image' },
  { slug: 'birthday', emoji: '🎂', title: 'День рождения', type: 'text' },
];

/** Виртуальная рубрика ленты: все праздники одним чипом (бэкенд slug `holidays`). */
const virtualFeedCategories: Category[] = [
  {
    slug: 'holidays',
    emoji: '🎉',
    title: 'Праздники',
    type: 'image',
    description: '14 февраля, 23 февраля, 8 марта, Новый год, день рождения',
  },
];

export const categoryGroups: CategoryGroup[] = [
  { name: 'Текстовые промпты', categories: textCategories },
  { name: 'Картинки и видео', categories: imageCategories },
  { name: 'Праздники', categories: holidayCategories },
];

export const allCategories = [
  ...textCategories,
  ...imageCategories,
  ...holidayCategories,
  ...virtualFeedCategories,
];
export const textOnlyCategories = textCategories;
export const imageOnlyCategories = [...imageCategories, ...holidayCategories.filter(c => c.type === 'image')];

// Popular slugs for quick access
export const popularTextSlugs = ['excuses', 'pickup', 'resume', 'contracts', 'compliments', 'toasts', 'apologies', 'flirt'];
export const popularImageSlugs = ['anime', 'cyberpunk', 'avatar', 'art', 'fantasy', '3d', 'stickers', 'portrait'];

/** Чипы рубрик на странице ленты: популярные изображения + один «Праздники». */
export const popularFeedRubricSlugs = [...popularImageSlugs, 'holidays'] as const;

export function getCategoryBySlug(slug: string): Category | undefined {
  return allCategories.find((cat) => cat.slug === slug);
}

export function getCategoriesByGroup(groupName: string): Category[] {
  const group = categoryGroups.find((g) => g.name === groupName);
  return group?.categories || [];
}

export function getCategoriesByType(type: 'text' | 'image' | 'video'): Category[] {
  // For video, return image categories as they share the same visual nature
  if (type === 'video') {
    return allCategories.filter((cat) => cat.type === 'image');
  }
  return allCategories.filter((cat) => cat.type === type);
}
