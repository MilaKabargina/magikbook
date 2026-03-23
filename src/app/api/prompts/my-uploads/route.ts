import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const token = req.headers.get('authorization') ?? '';
    const cookieHeader = req.headers.get('cookie') ?? '';
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    // Get moderation_status filter from URL if present
    const url = new URL(req.url);
    const moderationStatus = url.searchParams.get('moderation_status');

    const queryParams = moderationStatus ? `?moderation_status=${encodeURIComponent(moderationStatus)}` : '';

    const response = await fetch(`${backendUrl}/api/prompts/my-uploads${queryParams}`, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: token } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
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
