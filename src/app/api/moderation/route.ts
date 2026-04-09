import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/moderation
 * Proxies to FastAPI with moderation_status query (not "status").
 */
export async function GET(req: NextRequest) {
  try {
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

    const { searchParams } = new URL(req.url);
    const moderationStatus =
      searchParams.get('moderation_status') || searchParams.get('status') || 'pending';

    const backendUrl = new URL(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/moderation`,
    );
    backendUrl.searchParams.set('moderation_status', moderationStatus);

    const backendRes = await fetch(backendUrl.toString(), {
      headers: {
        Cookie: req.headers.get('cookie') || '',
      },
    });

    if (!backendRes.ok) {
      const err = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: (err as { detail?: string }).detail || 'Ошибка при получении списка' },
        { status: backendRes.status },
      );
    }

    const data = await backendRes.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Moderation list error:', error);
    return NextResponse.json({ detail: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
