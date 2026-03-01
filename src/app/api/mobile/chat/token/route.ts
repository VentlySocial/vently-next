import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';

export async function GET(request: NextRequest) {
  const session = await getSessionFromMobileApiRequest(request);
  if (!session) {
    return MobileErrors.unauthorized();
  }

  // Backward compatibility — returns empty token.
  // Mobile app will stop using chat_token once updated.
  return NextResponse.json({ token: '' });
}
