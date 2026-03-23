'use client';

import { useEffect, useRef, useCallback } from 'react';

// Telegram User type from widget
type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

declare global {
  interface Window {
    onTelegramAuth?: (user: TelegramUser) => void;
  }
}

interface TelegramLoginWidgetProps {
  botName: string;
  onAuth: (user: TelegramUser) => void;
  buttonSize?: 'small' | 'medium' | 'large';
  lang?: string;
  requestAccess?: 'write' | true;
  className?: string;
  uniqueId?: string; // Для разных инстансов на одной странице
}

export function TelegramLoginWidget({
  botName,
  onAuth,
  buttonSize = 'large',
  lang = 'ru',
  requestAccess = 'write',
  className = '',
  uniqueId = 'default',
}: TelegramLoginWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const isInitializedRef = useRef(false);

  // Стабильный callback через useCallback
  const stableOnAuth = useCallback(
    (user: TelegramUser) => {
      onAuth(user);
    },
    [onAuth]
  );

  useEffect(() => {
    // Предотвращаем повторную инициализацию
    if (isInitializedRef.current || !containerRef.current) {
      return;
    }

    const container = containerRef.current;

    // Создаём уникальный ID для скрипта этого инстанса
    const scriptId = `telegram-widget-script-${uniqueId}`;

    // Удаляем старый скрипт с таким ID если есть
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    // Устанавливаем глобальный callback перед вставкой скрипта
    window.onTelegramAuth = stableOnAuth;

    // Создаём новый скрипт
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', botName);
    script.setAttribute('data-size', buttonSize);
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', String(requestAccess));
    script.setAttribute('data-lang', lang);

    // Сохраняем ref и помечаем как инициализированный
    scriptRef.current = script;
    isInitializedRef.current = true;

    // Вставляем скрипт в контейнер
    container.appendChild(script);

    // Cleanup
    return () => {
      // Удаляем только скрипт этого компонента
      if (scriptRef.current && scriptRef.current.parentNode) {
        scriptRef.current.remove();
      }
      scriptRef.current = null;
      isInitializedRef.current = false;

      // Очищаем глобальный callback только если это последний виджет
      // (в реальности можно оставить, он будет перезаписан следующим виджетом)
      if (window.onTelegramAuth === stableOnAuth) {
        window.onTelegramAuth = undefined;
      }
    };
  }, [botName, buttonSize, lang, requestAccess, stableOnAuth, uniqueId]);

  return (
    <div
      ref={containerRef}
      className={`flex justify-center ${className}`}
      // Важно: никаких React-детей внутри! Контейнер пустой для imperative DOM
    />
  );
}

export type { TelegramUser };
