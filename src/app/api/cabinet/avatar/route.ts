import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Прокси загрузки аватара на FastAPI (multipart).
 */
export async function POST(req: NextRequest) {
  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const cookie = req.headers.get('cookie');
    if (!cookie) {
      return NextResponse.json({ detail: 'Требуется авторизация' }, { status: 401 });
    }

    const formData = await req.formData();
    const res = await fetch(`${backendUrl}/api/cabinet/avatar`, {
      method: 'POST',
      headers: { Cookie: cookie },
      body: formData,
    });

    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { detail: text.slice(0, 200) || 'Ошибка сервера' },
        { status: res.status },
      );
    }

    return NextResponse.json(data, { status: res.status });
  } catch (e) {
    console.error('cabinet avatar proxy:', e);
    return NextResponse.json({ detail: 'Ошибка загрузки аватара' }, { status: 500 });
  }
}
