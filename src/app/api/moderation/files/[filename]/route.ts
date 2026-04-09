import { NextRequest, NextResponse } from 'next/server';

/**
 * Proxy moderation file preview to FastAPI (cookie auth).
 * Must exist so the request is handled before global /api rewrite, and cookies reach the backend.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename: raw } = await params;
  let filename = raw;
  try {
    filename = decodeURIComponent(raw);
  } catch {
    filename = raw;
  }
  if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return NextResponse.json({ detail: 'Invalid filename' }, { status: 400 });
  }

  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
  const upstream = await fetch(
    `${backendUrl}/api/moderation/files/${encodeURIComponent(filename)}`,
    {
      headers: { Cookie: req.headers.get('cookie') || '' },
      cache: 'no-store',
    },
  );

  if (!upstream.ok) {
    const err = await upstream.json().catch(() => ({}));
    return NextResponse.json(
      { detail: (err as { detail?: string }).detail || 'Not found' },
      { status: upstream.status },
    );
  }

  const blob = await upstream.blob();
  const ct = upstream.headers.get('content-type') || 'application/octet-stream';
  return new NextResponse(blob, {
    status: 200,
    headers: { 'Content-Type': ct },
  });
}
