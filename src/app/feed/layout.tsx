import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Лента промптов — MagikBook',
    description: 'Актуальные AI-промпты для ChatGPT и Midjourney: тексты, картинки, видео. Фильтрация по популярности, новизне и категориям.',
    openGraph: {
        title: 'Лента промптов — MagikBook',
        description: 'Актуальные AI-промпты для ChatGPT и Midjourney.',
    },
};

export default function FeedLayout({ children }: { children: React.ReactNode }) {
    return children;
}
