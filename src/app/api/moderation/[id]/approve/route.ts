import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/moderation/[id]/approve
 * Backend expects cookie only; VK/Telegram handled server-side.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const authRes = await fetch(`${process.env.BACKEND_URL || 'http://localhost:8000'}/api/auth/me`, {
      headers: {
        Cookie: req.headers.get('cookie') || '',
      },
    });

    if (!authRes.ok) {
      return NextResponse.json({ detail: 'Требуется авторизация' }, { status: 401 });
    }

    const userData = await authRes.json();
    if (!userData.is_admin) {
      return NextResponse.json({ detail: 'Доступ только для администраторов' }, { status: 403 });
    }

    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/moderation/${id}/approve`,
      {
        method: 'POST',
        headers: {
          Cookie: req.headers.get('cookie') || '',
        },
      },
    );

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: (errorData as { detail?: string }).detail || 'Ошибка при одобрении' },
        { status: backendRes.status },
      );
    }

    const result = (await backendRes.json()) as {
      prompt?: {
        vk_post_url?: string | null;
        telegram_message_url?: string | null;
        moderation_status?: string;
      };
    };

    const p = result.prompt;

    return NextResponse.json({
      success: true,
      message: 'Материал обработан',
      vk_post_url: p?.vk_post_url,
      telegram_message_url: p?.telegram_message_url,
      moderation_status: p?.moderation_status,
    });
  } catch (error) {
    console.error('Approve error:', error);
    return NextResponse.json({ detail: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
