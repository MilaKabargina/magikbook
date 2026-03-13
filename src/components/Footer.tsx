import Link from 'next/link';

const alchemySymbols = ['♄', '♃', '♀', '♂'];

export function Footer() {
  return (
    <footer className="border-t border-[#b87333]/20 bg-[#0d0118]">
      <div className="container mx-auto px-4 py-12">
        {/* Alchemy line */}
        <div className="alchemy-line mb-8">
          {alchemySymbols.map((symbol, i) => (
            <span key={i} className="text-lg font-crimson">{symbol}</span>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo and tagline */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <span className="text-xl font-cinzel font-bold text-gradient-gold">
                MagikBook
              </span>
            </div>
            <p className="text-sm text-muted-foreground font-crimson italic">
              "Магия промптов — в твоих руках"
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap items-center justify-center gap-6 md:gap-8">
            <Link
              href="/generate"
              className="text-sm text-[#f3e8ff]/70 hover:text-[#b87333] transition-colors"
            >
              Генератор
            </Link>
            <Link
              href="/categories"
              className="text-sm text-[#f3e8ff]/70 hover:text-[#b87333] transition-colors"
            >
              Категории
            </Link>
            <Link
              href="/ritual"
              className="text-sm text-[#f3e8ff]/70 hover:text-[#b87333] transition-colors"
            >
              О проекте
            </Link>
            <Link
              href="https://kamorka.online"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#b87333] hover:text-[#da9a5b] transition-colors"
            >
              Каморка
            </Link>
          </nav>
        </div>

        {/* Dashed separator */}
        <div className="my-8 border-t border-dashed border-[#b87333]/30" />

        {/* Legal links */}
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 mb-6">
          <Link
            href="/privacy"
            className="text-xs text-[#f3e8ff]/50 hover:text-[#b87333] transition-colors"
          >
            Политика конфиденциальности
          </Link>
          <Link
            href="/cookies"
            className="text-xs text-[#f3e8ff]/50 hover:text-[#b87333] transition-colors"
          >
            Использование Cookie
          </Link>
          <Link
            href="/personal-data"
            className="text-xs text-[#f3e8ff]/50 hover:text-[#b87333] transition-colors"
          >
            Обработка персональных данных
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="text-center space-y-2">
          <p className="text-xs text-muted-foreground font-crimson italic">
            Все промпты генерируются ИИ по методике VibeCraft
          </p>
          <p className="text-xs text-[#b87333]/60">
            © 2026 Вайбкрафт & Каморка • magikbook.ru
          </p>
          <p className="text-xs text-muted-foreground/50 font-crimson italic">
            "Существуй вопреки. Хаос — это порядок."
          </p>
        </div>
      </div>
    </footer>
  );
}
