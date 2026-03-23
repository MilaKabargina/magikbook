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
 * GET /api/auth/google/callback
 * Receives Google OAuth code, proxies to backend, forwards access_token cookie,
 * then posts oauth_success to the opener popup window.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    if (error) return errorPage(error);
    if (!code || !state) return errorPage('Missing code or state');

    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    const response = await fetch(
      `${backendUrl}/api/auth/google/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      {
        headers: { Cookie: req.headers.get('cookie') || '' },
        redirect: 'manual',
      }
    );

    // Backend returns 302 with Set-Cookie on success
    if (response.status === 302 || response.status === 307) {
      // Forward all Set-Cookie headers from backend
      const setCookies = response.headers.getSetCookie();
      const headers: Record<string, string> = { 'Content-Type': 'text/html' };

      if (setCookies && setCookies.length > 0) {
        // For multiple cookies, we need to use append - but for NextResponse we use headers object
        // So we join them properly for the response
        setCookies.forEach((cookie, index) => {
          if (index === 0) {
            headers['Set-Cookie'] = cookie;
          } else {
            // For additional cookies, we need to handle them differently
            // In NextResponse we can use append via the response object
          }
        });
      }

      const res = new NextResponse(
        `<!DOCTYPE html><html><body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'oauth_success' }, '*');
            }
            window.close();
          </script>
          <p>Авторизация успешна! Закрываю окно...</p>
        </body></html>`,
        { headers }
      );

      // Append additional cookies
      if (setCookies && setCookies.length > 1) {
        setCookies.slice(1).forEach((cookie) => {
          res.headers.append('Set-Cookie', cookie);
        });
      }

      return res;
    }

    const errorData = await response.json().catch(() => ({ detail: 'OAuth failed' }));
    return errorPage(errorData.detail || `Auth error ${response.status}`);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    return errorPage('Internal server error');
  }
}
