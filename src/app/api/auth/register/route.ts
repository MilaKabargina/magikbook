import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({}));
    const res = NextResponse.json(data, { status: response.status });

    // Forward all Set-Cookie headers from backend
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
      { status: 500 }
    );
  }
}
