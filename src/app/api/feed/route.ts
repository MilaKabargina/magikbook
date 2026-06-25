import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        const sessionToken = req.headers.get('x-session-token');
        const authHeader = req.headers.get('authorization');
        const cookieHeader = req.headers.get('cookie');

        if (sessionToken) headers['x-session-token'] = sessionToken;
        if (authHeader) headers['authorization'] = authHeader;
        if (cookieHeader) headers['cookie'] = cookieHeader;

        // Forward the query string as is
        const queryString = searchParams.toString();
        const targetUrl = `${backendUrl}/api/prompts/feed${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(targetUrl, {
            method: 'GET',
            headers,
            cache: 'no-store',
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: 'Failed to fetch feed from backend' },
                { status: response.status }
            );
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Error proxying feed request:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
