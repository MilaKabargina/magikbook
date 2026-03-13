import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/publish/telegram
 * Publishes content to Telegram channel
 */
export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const authRes = await fetch(`${process.env.BACKEND_URL || 'http://localhost:8000'}/api/auth/me`, {
      headers: {
        'Cookie': req.headers.get('cookie') || '',
      },
    });

    if (!authRes.ok) {
      return NextResponse.json(
        { detail: 'Требуется авторизация' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { prompt_id, title, prompt_text, media_url, media_type } = body;

    if (!prompt_id) {
      return NextResponse.json(
        { detail: 'ID промпта обязателен' },
        { status: 400 }
      );
    }

    // Call backend to publish to Telegram
    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/publish/telegram`,
      {
        method: 'POST',
        headers: {
          'Cookie': req.headers.get('cookie') || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt_id,
          title,
          prompt_text,
          media_url,
          media_type,
        }),
      }
    );

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: errorData.detail || 'Ошибка публикации в Telegram' },
        { status: backendRes.status }
      );
    }

    const result = await backendRes.json();

    return NextResponse.json({
      success: true,
      message: 'Опубликовано в Telegram',
      message_url: result.message_url,
      message_id: result.message_id,
    });

  } catch (error) {
    console.error('Telegram publish error:', error);
    return NextResponse.json(
      { detail: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
