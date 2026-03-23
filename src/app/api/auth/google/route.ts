import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/auth/google
 * Initiates Google OAuth flow — proxies backend redirect to avoid exposing
 * internal Docker hostname (magikbook-api) to the browser.
 */
export async function GET(req: NextRequest) {
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

  const response = await fetch(`${backendUrl}/api/auth/google`, {
    redirect: 'manual',
  });

  const location = response.headers.get('location');
  if (!location) {
    return NextResponse.json({ error: 'Google OAuth not configured' }, { status: 503 });
  }

  const redirectRes = NextResponse.redirect(location);
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) redirectRes.headers.set('set-cookie', setCookie);
  return redirectRes;
}
