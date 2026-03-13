import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Добавить промпт — MagikBook',
    description: 'Опубликуй свой AI-промпт в каталог MagikBook. Текст, картинка или видео — поделись с сообществом.',
};

export default function SubmitLayout({ children }: { children: React.ReactNode }) {
    return children;
}
