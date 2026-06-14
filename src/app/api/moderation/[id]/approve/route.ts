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

    const payload = (await backendRes.json().catch(() => ({}))) as Record<string, unknown>;

    if (!backendRes.ok) {
      const fallback =
        typeof payload.detail === 'string'
          ? payload.detail
          : Array.isArray(payload.detail)
            ? (payload.detail as unknown[]).map(String).join('; ')
            : 'Ошибка при одобрении';
      return NextResponse.json(
        Object.keys(payload).length ? payload : { detail: fallback },
        { status: backendRes.status },
      );
    }

    // Пробрасываем ответ FastAPI целиком (errors, publishing_results, prompt, message).
    return NextResponse.json(payload);
  } catch (error) {
    console.error('Approve error:', error);
    return NextResponse.json({ detail: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
