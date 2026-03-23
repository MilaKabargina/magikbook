import { NextRequest, NextResponse } from 'next/server';

function errorPage(message: string): NextResponse {
  return new NextResponse(
    `<!DOCTYPE html><html><body>
      <script>
        if (window.opener) {
          window.opener.postMessage({ type: 'oauth_error', error: ${JSON.stringify(message)} }, '*');
        }
        window.close();
      </script>
      <p>Ошибка авторизации. Закрываю окно...</p>
    </body></html>`,
    { headers: { 'Content-Type': 'text/html' } }
  );
}

/**
 * GET /api/auth/vk/callback
 * Receives VK OAuth code, proxies to backend, forwards access_token cookie,
 * then posts oauth_success to the opener popup window.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (error) return errorPage(errorDescription || error);
    if (!code || !state) return errorPage('Missing code or state');

    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    const response = await fetch(
      `${backendUrl}/api/auth/vk/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      {
        headers: { Cookie: req.headers.get('cookie') || '' },
        redirect: 'manual',
      }
    );

    // Backend returns 302 with Set-Cookie on success
    if (response.status === 302 || response.status === 307) {
      const setCookie = response.headers.get('set-cookie');
      return new NextResponse(
        `<!DOCTYPE html><html><body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'oauth_success' }, '*');
            }
            window.close();
          </script>
          <p>Авторизация успешна! Закрываю окно...</p>
        </body></html>`,
        {
          headers: {
            'Content-Type': 'text/html',
            ...(setCookie ? { 'Set-Cookie': setCookie } : {}),
          },
        }
      );
    }

    const errorData = await response.json().catch(() => ({ detail: 'OAuth failed' }));
    return errorPage(errorData.detail || `Auth error ${response.status}`);
  } catch (err) {
    console.error('VK OAuth callback error:', err);
    return errorPage('Internal server error');
  }
}
