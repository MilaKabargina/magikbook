import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/auth/vk/callback
 * Handles VK ID OAuth callback
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');
    
    if (error) {
      // Send error message back to parent window and close popup
      return new NextResponse(
        `<!DOCTYPE html>
        <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'oauth_error', error: '${errorDescription || error}' }, '*');
            }
            window.close();
          </script>
          <p>Авторизация не удалась. Закрываю окно...</p>
        </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    if (!code) {
      return new NextResponse(
        `<!DOCTYPE html>
        <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'oauth_error', error: 'No authorization code' }, '*');
            }
            window.close();
          </script>
          <p>Ошибка авторизации. Закрываю окно...</p>
        </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    // Exchange code for tokens via backend
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/auth/vk/callback?code=${code}`, {
      headers: {
        'Cookie': req.headers.get('cookie') || '',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'OAuth failed' }));
      return new NextResponse(
        `<!DOCTYPE html>
        <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'oauth_error', error: '${errorData.detail || 'OAuth failed'}' }, '*');
            }
            window.close();
          </script>
          <p>Ошибка авторизации. Закрываю окно...</p>
        </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    const data = await response.json();

    // Success - send message to parent window and close popup
    return new NextResponse(
      `<!DOCTYPE html>
      <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ 
              type: 'oauth_success', 
              access_token: '${data.access_token}',
              user_id: '${data.user_id}',
              email: '${data.email}',
              username: '${data.username}'
            }, '*');
          }
          window.close();
        </script>
        <p>Авторизация успешна! Закрываю окно...</p>
      </body>
      </html>`,
      { 
        headers: { 
          'Content-Type': 'text/html',
          'Set-Cookie': response.headers.get('set-cookie') || ''
        } 
      }
    );

  } catch (err) {
    console.error('VK OAuth callback error:', err);
    return new NextResponse(
      `<!DOCTYPE html>
      <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'oauth_error', error: 'Internal server error' }, '*');
          }
          window.close();
        </script>
        <p>Внутренняя ошибка. Закрываю окно...</p>
      </body>
      </html>`,
      { headers: { 'Content-Type': 'text/html' } }
    );
  }
}
