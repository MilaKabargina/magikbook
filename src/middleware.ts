import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname, searchParams } = request.nextUrl;

    const protectedRoutes = ['/submit', '/cabinet', '/grimoire', '/my-prompt', '/admin'];

    // Check if current path matches any protected route
    const isProtected = protectedRoutes.some(route => pathname.startsWith(route));

    if (isProtected) {
        // Both backend and our middleware will look for this cookie
        const token = request.cookies.get('access_token');

        if (!token) {
            // User is not authenticated, redirect to login with callback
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
        '/submit/:path*',
        '/cabinet/:path*',
        '/grimoire/:path*',
        '/my-prompt/:path*',
        '/admin/:path*',
    ],
};
