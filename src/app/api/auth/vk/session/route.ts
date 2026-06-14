import { NextResponse } from 'next/server';

/**
 * POST /api/auth/vk/session
 * VK ID SDK: access_token после exchangeCode → JWT cookie (прокси на FastAPI).
 */
export async function POST(req: Request) {
  try {
    const body = await req.text();
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/auth/vk/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body || '{}',
    });

    const data = await response.json().catch(() => ({}));
    const res = NextResponse.json(data, { status: response.status });

    const setCookies = response.headers.getSetCookie();
    if (setCookies && setCookies.length > 0) {
      setCookies.forEach((cookie) => {
        res.headers.append('set-cookie', cookie);
      });
    }

    return res;
  } catch (error) {
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(error)}` },
      { status: 500 },
    );
  }
}
