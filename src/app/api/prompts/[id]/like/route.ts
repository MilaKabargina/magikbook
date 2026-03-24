import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.headers.get('authorization') ?? '';
    const cookieHeader = req.headers.get('cookie') ?? '';
    const sessionToken = req.headers.get('x-session-token') ?? '';
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    const response = await fetch(`${backendUrl}/api/prompts/${id}/like`, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: token } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(sessionToken ? { 'X-Session-Token': sessionToken } : {}),
      },
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(error)}` },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.headers.get('authorization') ?? '';
    const cookieHeader = req.headers.get('cookie') ?? '';
    const sessionToken = req.headers.get('x-session-token') ?? '';
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    const response = await fetch(`${backendUrl}/api/prompts/${id}/like`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: token } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(sessionToken ? { 'X-Session-Token': sessionToken } : {}),
      },
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(error)}` },
      { status: 500 }
    );
  }
}
