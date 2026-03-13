import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { UserCheck } from 'lucide-react';

export const metadata = {
  title: 'Обработка персональных данных | MagikBook',
  description: 'Согласие на обработку персональных данных пользователей MagikBook',
};

export default function PersonalDataPage() {
  return (
    <div className="min-h-screen bg-[#0d0118]">
      <Header />

      <main className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
              <UserCheck size={32} className="text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-cinzel font-bold text-[#f3e8ff] mb-4">
              Обработка персональных данных
            </h1>
            <p className="text-[#f3e8ff]/60">Согласие на обработку персональных данных</p>
          </div>

          {/* Content */}
          <div className="space-y-8">
            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Введение</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                Настоящим я (далее — "Субъект персональных данных") предоставляю свое согласие 
                на обработку моих персональных данных администратору сайта MagikBook (далее — "Оператор"), 
                который организует и осуществляет обработку персональных данных.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Перечень персональных данных</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed mb-4">
                Я даю согласие на обработку следующих персональных данных:
              </p>
              <ul className="list-disc list-inside text-[#f3e8ff]/80 space-y-2">
                <li>Фамилия, имя, отчество (при наличии)</li>
                <li>Адрес электронной почты</li>
                <li>Имя пользователя (никнейм)</li>
                <li>Фотография профиля (при авторизации через социальные сети)</li>
                <li>Данные о действиях в Сервисе (история посещений, предпочтения)</li>
                <li>IP-адрес и техническая информация об устройстве</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Цели обработки</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed mb-4">
                Персональные данные обрабатываются в следующих целях:
              </p>
              <ul className="list-disc list-inside text-[#f3e8ff]/80 space-y-2">
                <li>Регистрация и идентификация пользователя в Сервисе</li>
                <li>Предоставление доступа к функционалу Сервиса</li>
                <li>Отправка уведомлений и информационных сообщений</li>
                <li>Улучшение качества работы Сервиса</li>
                <li>Защита прав и законных интересов Оператора и пользователей</li>
                <li>Соблюдение требований законодательства РФ</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Способы обработки</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                Обработка персональных данных осуществляется с использованием средств автоматизации 
                и/или без их использования, включая сбор, запись, систематизацию, накопление, 
                хранение, уточнение (обновление, изменение), извлечение, использование, передачу 
                (распространение, предоставление, доступ), обезличивание, блокирование, удаление, 
                уничтожение персональных данных.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Срок действия согласия</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                Настоящее согласие действует до достижения целей обработки или до отзыва согласия 
                субъектом персональных данных. Я вправе в любой момент отозвать настоящее согласие 
                путем направления письменного уведомления на адрес электронной почты Оператора.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Права субъекта персональных данных</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed mb-4">
                Я подтверждаю, что мне известны мои права как субъекта персональных данных, 
                предусмотренные законодательством о персональных данных, в том числе:
              </p>
              <ul className="list-disc list-inside text-[#f3e8ff]/80 space-y-2">
                <li>Право на получение информации об обработке моих персональных данных</li>
                <li>Право на доступ к моим персональным данным</li>
                <li>Право на уточнение, блокирование или удаление данных</li>
                <li>Право на отзыв настоящего согласия</li>
                <li>Право на обжалование действий Оператора</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/20">
              <h2 className="text-xl font-cinzel font-bold text-[#f3e8ff] mb-4">Контактная информация</h2>
              <p className="text-[#f3e8ff]/80 leading-relaxed">
                По всем вопросам, связанным с обработкой персональных данных, обращайтесь: 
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
