import type { ReactElement } from 'react';

/**
 * Структурированные данные для главной: WebSite + краткое описание под запросы про примеры промптов.
 */
export function HomeSeoJsonLd(): ReactElement {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'MagikBook',
    url: 'https://magikbook.ru',
    description:
      'Библиотека промптов с примерами для нейросети и ИИ: промпты для фото, генерации изображений и картинок, промпт-инжиниринг и few-shot примеры.',
    inLanguage: 'ru-RU',
    publisher: {
      '@type': 'Organization',
      name: 'MagikBook',
      url: 'https://magikbook.ru',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
