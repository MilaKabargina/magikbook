import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/moderation/[id]/approve
 * Approves an item and triggers publishing to VK and Telegram
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check admin authentication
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

    const userData = await authRes.json();

    // Call backend to approve
    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/moderation/${id}/approve`,
      {
        method: 'POST',
        headers: {
          'Cookie': req.headers.get('cookie') || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          moderator_id: userData.id,
          publish_to_vk: true,
          publish_to_telegram: true,
        }),
      }
    );

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: errorData.detail || 'Ошибка при одобрении' },
        { status: backendRes.status }
      );
    }

    const result = await backendRes.json();

    return NextResponse.json({
      success: true,
      message: 'Материал одобрен и опубликован',
      vk_post_url: result.vk_post_url,
      telegram_message_url: result.telegram_message_url,
    });

  } catch (error) {
    console.error('Approve error:', error);
    return NextResponse.json(
      { detail: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
