import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Мой Гримуар — MagikBook',
    description: 'Твоя личная коллекция сохранённых AI-промптов. Храни лучшие заклинания для ChatGPT и Midjourney.',
};

export default function GrimoireLayout({ children }: { children: React.ReactNode }) {
    return children;
}
