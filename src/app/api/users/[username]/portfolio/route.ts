import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ username: string }> };

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { username } = await context.params;
    if (!username?.trim()) {
      return NextResponse.json({ detail: 'Username required' }, { status: 400 });
    }
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const encoded = encodeURIComponent(username.trim());
    const response = await fetch(`${backendUrl}/api/users/${encoded}/portfolio`, {
      method: 'GET',
      cache: 'no-store',
    });
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(error)}` },
      { status: 500 },
    );
  }
}
