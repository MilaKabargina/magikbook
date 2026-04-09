import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/moderation/[id]/reject
 * Backend has no JSON body; optional reason is query-only on API if added later.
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
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/moderation/${id}/reject`,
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
        { detail: (errorData as { detail?: string }).detail || 'Ошибка при отклонении' },
        { status: backendRes.status },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Материал отклонен',
    });
  } catch (error) {
    console.error('Reject error:', error);
    return NextResponse.json({ detail: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
