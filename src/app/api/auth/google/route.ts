import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/auth/google
 * Initiates Google OAuth flow
 */
export async function GET(req: NextRequest) {
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
  
  // Redirect to backend Google OAuth endpoint
  return NextResponse.redirect(`${backendUrl}/api/auth/google`);
}
