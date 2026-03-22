import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getCategoryBySlug } from '@/lib/categories';
import { headers } from 'next/headers';
import { Metadata } from 'next';
import Image from 'next/image';
import { PromptActions } from './PromptActions';
import { getImageUrl } from '@/lib/images';

async function fetchPrompt(id: string) {
  const localPort = process.env.PORT || 3002;
  const baseUrl = `http://127.0.0.1:${localPort}`;

  try {
    const res = await fetch(`${baseUrl}/api/prompts/${id}`, { cache: 'no-store' });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error('Failed to fetch prompt', err);
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await fetchPrompt(id);
  if (!item) {
    return { title: 'Промпт не найден — MagikBook' };
  }
  const promptText = item.prompt_text || item.promptText || '';
  return {
    title: `${item.title} — MagikBook`,
    description: promptText.substring(0, 160),
    openGraph: {
      title: item.title,
      description: promptText.substring(0, 160),
      images: item.preview_url ? [item.preview_url] : undefined,
    },
  };
}

export default async function PromptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await fetchPrompt(id);

  if (!item) {
    return (
      <div className="min-h-screen bg-[#0d0118] flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-12">
          <h1 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">Промпт не найден</h1>
          <p className="text-[#f3e8ff]/70 mb-6">Этот материал был удален или ссылка устарела.</p>
          <div className="flex gap-3">
            <Link href="/feed" className="px-4 py-2 rounded-lg bg-primary text-white font-bold">В ленту</Link>
            <Link href="/categories" className="px-4 py-2 rounded-lg border border-primary/40 text-[#f3e8ff]">В категории</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const categorySlug = item.category || (item.categories ? item.categories[0] : null);
  const category = getCategoryBySlug(categorySlug);
  const title = item.title;
  const promptText = item.prompt_text || item.promptText;
  const previewUrl = item.preview_url || item.previewUrl;

  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <Link href="/feed" className="text-sm text-primary hover:text-primary/80">← Назад в ленту</Link>
        <article className="max-w-3xl mt-4 rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-6">
          {category && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-sm mb-3">
              <span>{category.emoji}</span>
              <span>{category.title}</span>
            </div>
          )}
          <h1 className="text-3xl font-cinzel font-bold text-[#f3e8ff] mb-4">{title}</h1>
          {previewUrl && (
            <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-4 max-h-[420px]">
              <Image
                src={getImageUrl(previewUrl)}
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 800px"
                priority
              />
            </div>
          )}
          <pre className="p-4 rounded-xl bg-[#0d0118] border-l-4 border-primary text-[#f3e8ff]/90 whitespace-pre-wrap">
            {promptText}
          </pre>
          <PromptActions promptId={id} promptText={promptText} />
        </article>
      </main>
      <Footer />
    </div>
  );
}

