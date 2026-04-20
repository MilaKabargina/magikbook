'use client';

import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  DEFAULT_VK_APP_ID,
  getAccessTokenFromVkExchange,
} from '@/lib/vkIdExchange';

const VKID_SDK_URL = 'https://unpkg.com/@vkid/sdk@2.6.5/dist-sdk/umd/index.js';

type VkIdSdk = {
  Config: { init: (opts: Record<string, unknown>) => void };
  ConfigResponseMode: { Callback: unknown };
  ConfigSource: { LOWCODE: unknown };
  OAuthList: new () => {
    render: (opts: { container: HTMLElement; oauthList: string[] }) => {
      on: (ev: unknown, handler: (payload: unknown) => void) => unknown;
    };
  };
  Auth: {
    exchangeCode: (code: string, deviceId: string) => Promise<Record<string, unknown>>;
  };
  WidgetEvents: { ERROR: unknown };
  OAuthListInternalEvents: { LOGIN_SUCCESS: unknown };
};

export type VkIdLoginWidgetProps = {
  /** После успешной установки JWT cookie (например обновить user из /api/auth/me). */
  onLoggedIn: () => void | Promise<void>;
  className?: string;
};

export function VkIdLoginWidget({ onLoggedIn, className = '' }: VkIdLoginWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sdkLoaded, setSdkLoaded] = useState(() => 
    typeof window !== 'undefined' && !!(window as unknown as { VKIDSDK?: unknown }).VKIDSDK
  );
  const [status, setStatus] = useState<string | null>(null);
  const initDoneRef = useRef(false);
  const onLoggedInRef = useRef(onLoggedIn);
  onLoggedInRef.current = onLoggedIn;

  const appId = Number(
    process.env.NEXT_PUBLIC_VK_APP_ID || DEFAULT_VK_APP_ID,
  );
  const redirectUrl =
    process.env.NEXT_PUBLIC_VK_REDIRECT_URL || 'https://magikbook.ru/';

  const completeSession = useCallback(async (accessToken: string) => {
    const res = await fetch('/api/auth/vk/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ access_token: accessToken }),
    });
    const j = (await res.json().catch(() => ({}))) as { detail?: string; status?: string };
    if (!res.ok) {
      setStatus(typeof j.detail === 'string' ? j.detail : 'Не удалось войти через VK');
      return;
    }
    setStatus(null);
    await onLoggedInRef.current();
  }, []);

  useEffect(() => {
    if (!sdkLoaded || !containerRef.current || initDoneRef.current) return;
    const root = containerRef.current;
    const VKID = (window as unknown as { VKIDSDK?: VkIdSdk }).VKIDSDK;
    if (!VKID) {
      setStatus('VK ID SDK не загрузился');
      return;
    }

    initDoneRef.current = true;

    try {
      VKID.Config.init({
        app: appId,
        redirectUrl,
        responseMode: VKID.ConfigResponseMode.Callback,
        source: VKID.ConfigSource.LOWCODE,
        scope: 'vkid.personal_info',
      });
    } catch (e) {
      initDoneRef.current = false;
      setStatus(`VKID.Config.init: ${String(e)}`);
      return;
    }

    const oAuth = new VKID.OAuthList();
    oAuth
      .render({
        container: root,
        oauthList: ['vkid'],
      })
      .on(VKID.WidgetEvents.ERROR, (err: unknown) => {
        setStatus(`Ошибка виджета VK ID: ${String(err)}`);
      })
      .on(VKID.OAuthListInternalEvents.LOGIN_SUCCESS, (payload: unknown) => {
        const p = payload as { code?: string; device_id?: string };
        const code = p.code;
        const deviceId = p.device_id ?? '';
        if (!code) {
          setStatus('VK ID: нет authorization code');
          return;
        }
        void VKID.Auth.exchangeCode(code, deviceId)
          .then((data: unknown) => {
            const at = getAccessTokenFromVkExchange(data);
            if (!at) {
              setStatus('В ответе exchangeCode нет access_token');
              return;
            }
            return completeSession(at);
          })
          .catch((e: unknown) => setStatus(`exchangeCode: ${String(e)}`));
      });

    return () => {
      initDoneRef.current = false;
      root.innerHTML = '';
    };
  }, [sdkLoaded, appId, redirectUrl, completeSession]);

  return (
    <div className={className}>
      <Script
        src={VKID_SDK_URL}
        strategy="afterInteractive"
        onLoad={() => setSdkLoaded(true)}
      />
      <div ref={containerRef} className="min-h-[44px] flex justify-center" />
      {status && (
        <p className="mt-2 text-sm text-amber-300 text-center">{status}</p>
      )}
    </div>
  );
}
