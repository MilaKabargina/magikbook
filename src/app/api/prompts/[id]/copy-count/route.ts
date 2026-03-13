import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// POST /api/prompts/[id]/copy-count — increment copies counter
export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const sessionToken = req.headers.get('x-session-token') ?? '';
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';

        const response = await fetch(`${backendUrl}/api/prompts/${id}/copy-count`, {
            method: 'POST',
            headers: {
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
