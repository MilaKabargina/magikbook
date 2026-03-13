import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { allCategories } from '@/lib/categories';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Все категории промптов — MagikBook',
  description: 'Каталог категорий AI-промптов для ChatGPT, Midjourney и других нейросетей. Тексты, картинки, видео, бизнес и развлечения.',
  openGraph: {
    title: 'Все категории промптов — MagikBook',
    description: 'Каталог категорий AI-промптов для ChatGPT, Midjourney и других нейросетей.',
  },
};

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-[#f3e8ff] mb-3">Все категории</h1>
        <p className="text-[#f3e8ff]/70 mb-8">
          Выбери раздел и переходи к готовым заклинаниям. Каждая категория уже наполнена рабочими примерами.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allCategories.map((cat) => {
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-5 hover:border-primary/70 transition-colors"
              >
                <div className="text-2xl mb-2">{cat.emoji}</div>
                <h2 className="text-xl font-bold text-[#f3e8ff] mb-1">{cat.title}</h2>
                <p className="text-sm text-[#f3e8ff]/70 mb-3">{cat.description || 'Категория промптов и генераций'}</p>
                <div className="text-xs text-primary">Перейти к материалам →</div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
