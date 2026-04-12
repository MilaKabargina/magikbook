import type { Metadata } from "next";
import "./globals.css";
import ClientBody from "./ClientBody";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToaster } from "@/components/ThemeToaster";
import { Cinzel, Crimson_Text, Inter, JetBrains_Mono } from "next/font/google";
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

const SEO_KEYWORDS = [
  "примеры промптов",
  "промпт пример",
  "примеры промптов для фото",
  "примеры промптов для нейросети",
  "пример промпта для нейросети",
  "промпт инжиниринг пример",
  "библиотека промптов",
  "примеры промптов для генерации изображений",
  "промпт для ии примеры",
  "few shot промпт примеры",
  "промпт для генерации изображения пример",
  "пример промпта для создания фото",
  "промпты для фото с примерами",
  "примеры промптов для картинок",
  "пример промпта для фотографии",
  "MagikBook",
  "промпты",
  "ChatGPT",
  "Claude",
  "Gemini",
  "Midjourney",
  "нейросеть",
  "ИИ",
  "генератор промптов",
  "VibeCraft",
];

export const metadata: Metadata = {
  title: "MagikBook — библиотека промптов и примеры для ИИ",
  description:
    "Примеры промптов для нейросети и ИИ: готовые промпты для фото, генерации изображений и картинок. Библиотека промптов, промпт-инжиниринг и few-shot примеры — копируй в ChatGPT, Midjourney и другие модели.",
  keywords: SEO_KEYWORDS,
  authors: [{ name: "MagikBook" }],
  openGraph: {
    title: "MagikBook — библиотека промптов и примеры для ИИ",
    description:
      "Примеры промптов для нейросети: фото, картинки, генерация изображений. Промпт-инжиниринг и few-shot примеры в одной библиотеке.",
    url: "https://magikbook.ru",
    siteName: "MagikBook",
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MagikBook — библиотека промптов и примеры для ИИ",
    description:
      "Примеры промптов для нейросети и генерации изображений. Библиотека промптов и промпт-инжиниринг.",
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
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${cinzel.variable} ${crimsonText.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="antialiased bg-background text-foreground">
        <ThemeProvider>
          <ClientBody>
            {children}
            {modal}
            <ThemeToaster />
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
        </ThemeProvider>
      </body>
    </html>
  );
}

