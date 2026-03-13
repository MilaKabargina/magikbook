import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/auth/vk
 * Initiates VK ID OAuth flow
 */
export async function GET(req: NextRequest) {
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
  
  // Redirect to backend VK OAuth endpoint
  return NextResponse.redirect(`${backendUrl}/api/auth/vk`);
}
