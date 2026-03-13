import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Cookie } from 'lucide-react';

export const metadata = {
  title: 'Использование Cookie | MagikBook',
  description: 'Информация об использовании cookie-файлов на сайте MagikBook',
};

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-[#0d0118]">
      <Header />

      <main className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
              <Cookie size={32} className="text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-cinzel font-bold text-[#f3e8ff] mb-4">
              Использование Cookie
            </h1>
            <p className="text-[#f3e8ff]/60">Последнее обновление: 5 марта 2026 г.</p>
          </div>

          {/* Content */}
          <div className="space-y-8">
            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Что такое cookie?</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                Cookie (куки) — это небольшие текстовые файлы, которые сохраняются на вашем устройстве 
                (компьютере, планшете или мобильном телефоне) при посещении веб-сайтов. Они помогают 
                сайтам запоминать ваши предпочтения и улучшать пользовательский опыт.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Какие cookie мы используем?</h2>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#0d0118]/50">
                  <h3 className="font-bold text-[#f3e8ff] mb-2">Необходимые cookie</h3>
                  <p className="text-[#f3e8ff]/70 text-sm">
                    Эти cookie необходимы для работы Сервиса. Они обеспечивают базовые функции, 
                    такие как аутентификация и безопасность. Без этих cookie Сервис не может 
                    функционировать корректно.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#0d0118]/50">
                  <h3 className="font-bold text-[#f3e8ff] mb-2">Функциональные cookie</h3>
                  <p className="text-[#f3e8ff]/70 text-sm">
                    Эти cookie позволяют нам запоминать ваши настройки и предпочтения 
                    (например, выбранные категории промптов) для более удобного использования Сервиса.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#0d0118]/50">
                  <h3 className="font-bold text-[#f3e8ff] mb-2">Аналитические cookie</h3>
                  <p className="text-[#f3e8ff]/70 text-sm">
                    Мы используем аналитические cookie для понимания, как посетители взаимодействуют 
                    с Сервисом. Это помогает нам улучшать функциональность и пользовательский опыт.
                  </p>
                </div>
              </div>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Управление cookie</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed mb-4">
                Вы можете управлять использованием cookie следующими способами:
              </p>
              <ul className="list-disc list-inside text-[#f3e8ff]/80 space-y-2">
                <li>Настройки браузера — большинство браузеров позволяют управлять cookie в разделе настроек</li>
                <li>Отключение cookie может повлиять на функциональность Сервиса</li>
                <li>Вы можете удалить сохраненные cookie в любой момент</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Срок хранения cookie</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                Срок хранения cookie зависит от их типа:
              </p>
              <ul className="list-disc list-inside text-[#f3e8ff]/80 space-y-2 mt-4">
                <li><strong>Сессионные cookie</strong> — удаляются при закрытии браузера</li>
                <li><strong>Постоянные cookie</strong> — хранятся от нескольких дней до нескольких месяцев</li>
                <li><strong>Cookie аутентификации</strong> — хранятся до выхода из аккаунта</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Контакты</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                Если у вас есть вопросы об использовании cookie, свяжитесь с нами: 
                <a href="mailto:support@magikbook.ru" className="text-primary hover:underline">
                  support@magikbook.ru
                </a>
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
