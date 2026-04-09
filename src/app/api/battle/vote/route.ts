import { NextResponse } from 'next/server';

const UPSTREAM_BODY_PREVIEW_LEN = 400;

/**
 * Parses upstream response body as JSON; logs Content-Type and a short preview on failure.
 *
 * @param response - Fetch Response from the backend (headers only; body already read).
 * @param rawBody - Raw text body from `response.text()`.
 * @returns Parsed JSON or null if empty/non-JSON.
 */
function parseUpstreamJsonBody(
  response: Response,
  rawBody: string,
): Record<string, unknown> | unknown[] | null {
  const trimmed = rawBody.trim();
  const contentType = response.headers.get('content-type') ?? '';

  if (!trimmed) {
    console.error('[battle/vote proxy] Empty upstream body', {
      status: response.status,
      contentType,
    });
    return null;
  }

  try {
    return JSON.parse(trimmed) as Record<string, unknown> | unknown[];
  } catch (parseError) {
    const preview = trimmed
      .slice(0, UPSTREAM_BODY_PREVIEW_LEN)
      .replace(/\s+/g, ' ');
    console.error('[battle/vote proxy] Non-JSON upstream body', {
      status: response.status,
      contentType,
      preview,
      parseError:
        parseError instanceof Error ? parseError.message : String(parseError),
    });
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

    const sessionToken = req.headers.get('x-session-token');
    const cookie = req.headers.get('cookie');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (sessionToken) {
      headers['X-Session-Token'] = sessionToken;
    }
    if (cookie) {
      headers['Cookie'] = cookie;
    }

    const response = await fetch(`${backendUrl}/api/battle/vote`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    const raw = await response.text();
    const data = parseUpstreamJsonBody(response, raw);

    if (data === null) {
      const status = response.ok ? 502 : response.status;
      return NextResponse.json(
        { detail: 'Не удалось обработать ответ сервера' },
        { status },
      );
    }

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error proxying vote request:', error);
    return NextResponse.json(
      { detail: `Internal Server Error: ${String(error)}` },
      { status: 500 },
    );
  }
}
