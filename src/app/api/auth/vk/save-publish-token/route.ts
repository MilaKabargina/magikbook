import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/auth/vk/save-publish-token
 * Прокси на FastAPI: сохранение VK access token для постинга (только админ, cookie).
 */
export async function POST(req: NextRequest) {
  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const cookie = req.headers.get('cookie') || '';
    const body = await req.text();
    const res = await fetch(`${backendUrl}/api/auth/vk/save-publish-token`, {
      method: 'POST',
      headers: {
        Cookie: cookie,
        'Content-Type': 'application/json',
      },
      body: body || '{}',
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(e)}` },
      { status: 500 },
    );
  }
}
