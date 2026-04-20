import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  console.log("Middleware executed for:", pathname, searchParams.toString());

  // ─── VK OAuth callback forwarding ────────────────────────────────────────
  // После авторизации через oauth.vk.ru VK редиректит на https://magikbook.ru/
  // с параметрами ?code=XXX&state=vklogin:XXX (или vkpub:XXX для постинга).
  // Форвардим эти параметры на FastAPI /api/auth/vk/callback.
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  
  if (pathname === '/' && (code || state || searchParams.has('payload'))) {
    console.log("VK OAuth callback intercepted in middleware:", { pathname, code, state, fullQuery: searchParams.toString() });
  }

  // VK ID может удалять дефисы из state, поэтому используем vklogin и vkpub (алфавитные префиксы)
  if (
    pathname === '/' &&
    code &&
    state &&
    (state.startsWith('vklogin') || state.startsWith('vkpub'))
  ) {
    const apiUrl = request.nextUrl.clone();
    apiUrl.pathname = '/api/auth/vk/callback';
    // Параметры уже в searchParams, pathname меняем — code и state сохраняются
    return NextResponse.redirect(apiUrl);
  }

  // ─── Protected routes ────────────────────────────────────────────────────
  const protectedRoutes = ['/submit', '/cabinet', '/grimoire', '/my-prompt', '/admin'];
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtected) {
    const token = request.cookies.get('access_token');
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = '/';
      url.searchParams.set('login', 'true');
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/submit/:path*',
    '/cabinet/:path*',
    '/grimoire/:path*',
    '/my-prompt/:path*',
    '/admin/:path*',
  ],
};
