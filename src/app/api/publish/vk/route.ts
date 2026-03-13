import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/publish/vk
 * Publishes content to VK group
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

    // Call backend to publish to VK
    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/publish/vk`,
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
        { detail: errorData.detail || 'Ошибка публикации в VK' },
        { status: backendRes.status }
      );
    }

    const result = await backendRes.json();

    return NextResponse.json({
      success: true,
      message: 'Опубликовано в VK',
      post_url: result.post_url,
      post_id: result.post_id,
      vk_photo_url: result.vk_photo_url,
    });

  } catch (error) {
    console.error('VK publish error:', error);
    return NextResponse.json(
      { detail: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
