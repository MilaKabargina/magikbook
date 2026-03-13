import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        const sessionToken = req.headers.get('x-session-token');
        const authHeader = req.headers.get('authorization');
    const cookieHeader = req.headers.get('cookie');

        if (sessionToken) headers['x-session-token'] = sessionToken;
        if (authHeader) headers['authorization'] = authHeader;

        const response = await fetch(`${backendUrl}/api/prompts/homepage`, {
            method: 'GET',
            headers,
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: 'Failed to fetch homepage data from backend' },
                { status: response.status }
            );
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Error proxying homepage request:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
