import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const token = req.headers.get('authorization') ?? '';
    const cookieHeader = req.headers.get('cookie') ?? '';
    const sessionToken = req.headers.get('x-session-token') ?? '';
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/grimoire`, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: token } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(sessionToken ? { 'X-Session-Token': sessionToken } : {}),
      },
      cache: 'no-store',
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = req.headers.get('authorization') ?? '';
    const cookieHeader = req.headers.get('cookie') ?? '';
    const sessionToken = req.headers.get('x-session-token') ?? '';
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/api/grimoire`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: token } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(sessionToken ? { 'X-Session-Token': sessionToken } : {}),
      },
      body: JSON.stringify(body),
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

