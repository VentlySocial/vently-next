import { MobileErrors } from '@/lib/mobile-errors';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { NextRequest, NextResponse } from 'next/server';
import { createPrivateChannel } from '@/infrastructure/streamchat/chatService';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
  try {
    const session = await getSessionFromMobileApiRequest(request);
    const targetUserId = (await params).id;

    if (!session) {
      return MobileErrors.unauthorized();
    }

    if (!targetUserId) {
      return MobileErrors.badRequest('Target user ID is required');
    }

    // Create or get existing private channel
    const result = await createPrivateChannel(session.userId, targetUserId);

    return NextResponse.json({
      channelId: result.channelId,
      channelType: result.channelType,
      conversationId: result.conversationId,
      success: true,
    });
  } catch (error) {
    logger.api.error('Error starting private chat', { action: 'mobile-chat-private' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: 'Failed to start private chat' },
      { status: 500 }
    );
  }
}
