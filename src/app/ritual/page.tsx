import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ритуал работы с MagikBook — гайд для новых пользователей',
  description: 'Пошаговый гайд по MagikBook: как найти, адаптировать и сохранить AI-промпты для ChatGPT и Midjourney.',
};

const steps = [
  { title: 'Найди сценарий', text: 'Открой категории и выбери задачу: текст, картинка, видео, переговоры или личные кейсы.' },
  { title: 'Возьми шаблон', text: 'Открой карточку, изучи структуру, замени переменные в фигурных скобках на свои данные.' },
  { title: 'Сгенерируй и доработай', text: 'Запусти генератор, отредактируй результат под свой стиль и цель.' },
  { title: 'Сохрани в Гримуар', text: 'Добавь рабочие заклинания в личный раздел, чтобы переиспользовать в будущем.' },
];

export default function RitualPage() {
  return (
    <div className="min-h-screen bg-[#0d0118] flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-[#f3e8ff] mb-3">Ритуал работы с MagikBook</h1>
        <p className="text-[#f3e8ff]/70 mb-8">
          Быстрый путь для новых пользователей и партнеров: как выбрать, адаптировать и сохранить контент без лишних шагов.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {steps.map((step, i) => (
            <div key={step.title} className="rounded-2xl border border-primary/30 bg-[#1a0533]/60 p-5">
              <p className="text-primary font-bold mb-2">Шаг {i + 1}</p>
              <h2 className="text-xl font-bold text-[#f3e8ff] mb-2">{step.title}</h2>
              <p className="text-[#f3e8ff]/75">{step.text}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#b87333]/40 bg-[#1a0533]/40 p-6">
          <h3 className="text-2xl font-cinzel font-bold text-[#f3e8ff] mb-3">FAQ для партнеров</h3>
          <ul className="space-y-2 text-[#f3e8ff]/80">
            <li><b>Как добавить новый контент?</b> Через страницу “Добавить промпт”.</li>
            <li><b>Где смотреть сохраненные материалы?</b> В разделе “Гримуар”.</li>
            <li><b>Как понять, что работает лучше?</b> По лайкам, копиям и голосам в битве.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/submit" className="px-4 py-2 rounded-lg bg-primary text-white font-bold">Добавить контент</Link>
            <Link href="/categories" className="px-4 py-2 rounded-lg border border-primary/40 text-[#f3e8ff]">Открыть категории</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
