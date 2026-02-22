import { NextRequest, NextResponse } from 'next/server';
import { createUserToken } from '@/infrastructure/streamchat/chatService';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  try {

    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
        return MobileErrors.unauthorized();
    }

    const token = await createUserToken(session.userId);

    return NextResponse.json({ token });
  } catch (error) {
    logger.api.error('Error generating chat token', { action: 'mobile-chat-token' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
