import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/auth/vk
 * Initiates VK ID OAuth flow — proxies backend redirect to avoid exposing
 * internal Docker hostname (magikbook-api) to the browser.
 */
export async function GET(req: NextRequest) {
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
  const search = req.nextUrl.search || '';

  const response = await fetch(`${backendUrl}/api/auth/vk${search}`, {
    redirect: 'manual',
  });

  const location = response.headers.get('location');
  if (!location) {
    return NextResponse.json({ error: 'VK OAuth not configured' }, { status: 503 });
  }

  const redirectRes = NextResponse.redirect(location);

  // Forward ALL Set-Cookie headers (oauth_state + oauth_pkce)
  const setCookies = response.headers.getSetCookie();
  if (setCookies && setCookies.length > 0) {
    setCookies.forEach((cookie) => {
      redirectRes.headers.append('set-cookie', cookie);
    });
  }

  return redirectRes;
}
