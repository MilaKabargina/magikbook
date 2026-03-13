import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const sessionToken = req.headers.get('x-session-token');
    const authHeader = req.headers.get('authorization');
    const cookieHeader = req.headers.get('cookie');

    if (sessionToken) headers['x-session-token'] = sessionToken;
    if (authHeader) headers['authorization'] = authHeader;
    if (cookieHeader) headers['Cookie'] = cookieHeader;

    const response = await fetch(`${backendUrl}/api/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to generate prompt from backend' },
        { status: response.status }
      );
    }

    // Stream the SSE response directly to the client
    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Error proxying generate request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
