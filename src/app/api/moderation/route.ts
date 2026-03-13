import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/moderation
 * Returns list of items pending moderation or with specific status
 */
export async function GET(req: NextRequest) {
  try {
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
    
    // Check if user is admin (you may want to add an is_admin field to your user model)
    // For now, we'll allow any authenticated user to view moderation queue
    // In production, add proper admin checks

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'pending';

    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/moderation?status=${status}`,
      {
        headers: {
          'Cookie': req.headers.get('cookie') || '',
        },
      }
    );

    if (!backendRes.ok) {
      return NextResponse.json(
        { detail: 'Ошибка при получении списка' },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Moderation list error:', error);
    return NextResponse.json(
      { detail: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
