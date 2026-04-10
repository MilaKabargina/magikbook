import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Лента промптов — примеры для ИИ и генерации изображений',
    description:
        'Актуальные примеры промптов для нейросети: тексты, картинки, видео. Промпты для фото и генерации изображений — фильтры по трендам, новизне и категориям.',
    openGraph: {
        title: 'Лента промптов — примеры для ИИ и генерации изображений',
        description:
            'Примеры промптов для нейросети: ChatGPT, Midjourney, фото и картинки.',
    },
};

export default function FeedLayout({ children }: { children: React.ReactNode }) {
    return children;
}
