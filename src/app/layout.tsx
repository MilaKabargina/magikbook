import type { Metadata } from "next";
import "./globals.css";
import ClientBody from "./ClientBody";
import { Cinzel, Crimson_Text, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import Script from "next/script";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const crimsonText = Crimson_Text({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-crimson",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-mono-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MagikBook — Магическая книга промптов",
  description: "Опиши задачу — получи готовый промпт для ChatGPT, Claude или Gemini. Магическая книга промптов на все случаи жизни по методике VibeCraft.",
  keywords: "промпты, ChatGPT, Claude, Gemini, AI, ИИ, генератор промптов, VibeCraft",
  authors: [{ name: "MagikBook" }],
  openGraph: {
    title: "MagikBook — Магическая книга промптов",
    description: "Опиши задачу — получи готовый промпт для ChatGPT, Claude или Gemini",
    url: "https://magikbook.ru",
    siteName: "MagikBook",
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MagikBook — Магическая книга промптов",
    description: "Опиши задачу — получи готовый промпт для ChatGPT, Claude или Gemini",
  },
  verification: {
    yandex: "9fabc928e421cd36",
  },
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${cinzel.variable} ${crimsonText.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body suppressHydrationWarning className="antialiased bg-[#0d0118]">
        <ClientBody>
          {children}
          {modal}
          <Toaster theme="dark" position="bottom-right" richColors toastOptions={{
            style: { background: '#1a0533', borderColor: '#b87333', color: '#f3e8ff' }
          }} />
          <Script id="yandex-metrika" strategy="afterInteractive">
            {`
              (function(m,e,t,r,i,k,a){
                  m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                  m[i].l=1*new Date();
                  for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
                  k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
              })(window, document,'script','https://mc.yandex.ru/metrika/tag.js', 'ym');
          
              ym(87561050, 'init', {webvisor:true, clickmap:true, referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
            `}
          </Script>
          <noscript>
            <div>
              <img src="https://mc.yandex.ru/watch/87561050" style={{ position: "absolute", left: "-9999px" }} alt="" />
            </div>
          </noscript>
        </ClientBody>
      </body>
    </html>
  );
}

