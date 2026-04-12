import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Shield } from 'lucide-react';

export const metadata = {
  title: 'Политика конфиденциальности | MagikBook',
  description: 'Политика конфиденциальности сервиса MagikBook — магическая книга промптов',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
              <Shield size={32} className="text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-cinzel font-bold text-foreground mb-4">
              Политика конфиденциальности
            </h1>
            <p className="text-foreground/60">Последнее обновление: 5 марта 2026 г.</p>
          </div>

          {/* Content */}
          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <div className="space-y-8">
              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">1. Общие положения</h2>
                <p className="text-foreground/80 leading-relaxed">
                  Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных 
                  пользователей сервиса MagikBook (далее — "Сервис"). Используя Сервис, вы соглашаетесь с условиями 
                  данной Политики.
                </p>
              </section>

              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">2. Собираемые данные</h2>
                <p className="text-foreground/80 leading-relaxed mb-4">
                  Мы можем собирать следующие категории персональных данных:
                </p>
                <ul className="list-disc list-inside text-foreground/80 space-y-2">
                  <li>Адрес электронной почты</li>
                  <li>Имя пользователя</li>
                  <li>Информация из профилей социальных сетей (при авторизации через OAuth)</li>
                  <li>Технические данные (IP-адрес, тип браузера, cookies)</li>
                  <li>Созданные вами промпты и контент</li>
                </ul>
              </section>

              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">3. Цели обработки данных</h2>
                <p className="text-foreground/80 leading-relaxed mb-4">
                  Персональные данные обрабатываются для следующих целей:
                </p>
                <ul className="list-disc list-inside text-foreground/80 space-y-2">
                  <li>Предоставление доступа к функциям Сервиса</li>
                  <li>Создание и управление учетной записью</li>
                  <li>Коммуникация с пользователями</li>
                  <li>Улучшение качества Сервиса</li>
                  <li>Соблюдение требований законодательства</li>
                </ul>
              </section>

              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">4. Защита данных</h2>
                <p className="text-foreground/80 leading-relaxed">
                  Мы принимаем необходимые организационные и технические меры для защиты персональных данных 
                  от неправомерного доступа, уничтожения, изменения или распространения. Используем 
                  шифрование данных при передаче и хранении.
                </p>
              </section>

              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">5. Передача данных третьим лицам</h2>
                <p className="text-foreground/80 leading-relaxed">
                  Мы не передаем персональные данные третьим лицам без вашего согласия, за исключением 
                  случаев, предусмотренных законодательством, или когда это необходимо для работы Сервиса 
                  (например, хостинг-провайдеры).
                </p>
              </section>

              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">6. Ваши права</h2>
                <p className="text-foreground/80 leading-relaxed mb-4">
                  Вы имеете право:
                </p>
                <ul className="list-disc list-inside text-foreground/80 space-y-2">
                  <li>Получить информацию о своих персональных данных</li>
                  <li>Требовать исправления неточных данных</li>
                  <li>Требовать удаления своих данных</li>
                  <li>Отозвать согласие на обработку данных</li>
                </ul>
              </section>

              <section className="p-6 rounded-2xl bg-gradient-to-br from-card to-secondary/50 border border-primary/20">
                <h2 className="text-xl font-cinzel font-bold text-foreground mb-4">7. Контакты</h2>
                <p className="text-foreground/80 leading-relaxed">
                  По вопросам, связанным с обработкой персональных данных, обращайтесь: 
                  <a href="mailto:support@magikbook.ru" className="text-primary hover:underline">
                    support@magikbook.ru
                  </a>
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
