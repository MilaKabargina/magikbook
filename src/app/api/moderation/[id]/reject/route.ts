import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/moderation/[id]/reject
 * Rejects an item and removes it from the queue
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

    // Call backend to reject
    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/moderation/${id}/reject`,
      {
        method: 'POST',
        headers: {
          'Cookie': req.headers.get('cookie') || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          moderator_id: userData.id,
        }),
      }
    );

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: errorData.detail || 'Ошибка при отклонении' },
        { status: backendRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Материал отклонен',
    });

  } catch (error) {
    console.error('Reject error:', error);
    return NextResponse.json(
      { detail: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
