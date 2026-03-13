import { NextResponse } from 'next/server';

/**
 * POST /api/auth/logout
 * Logout user and clear HttpOnly cookie via backend
 */
export async function POST(req: Request) {
  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const cookieHeader = req.headers.get('cookie') ?? '';

    const response = await fetch(`${backendUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
    });

    const data = await response.json().catch(() => ({ status: 'ok' }));

    // Return response and clear cookie on frontend side as well
    const nextResponse = NextResponse.json(data, { status: response.status });

    // Clear the access_token cookie
    nextResponse.cookies.delete('access_token');

    return nextResponse;
  } catch (error) {
    console.error('Error in logout:', error);
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(error)}` },
      { status: 500 }
    );
  }
}
