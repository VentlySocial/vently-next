import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { messagingService } from '@/dal/services/mobile/messaging-service';
import { logger } from '@/lib/logger';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id?: string }> },
) {
  const action = 'mobile-chat-mark-read';
  try {
    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
      return MobileErrors.unauthorized();
    }

    const conversationId = (await params).id;
    if (!conversationId) {
      return MobileErrors.badRequest('Conversation ID is required');
    }

    // Verify user is a member
    const conversation = await messagingService.getConversationById(conversationId);
    if (!conversation) {
      return MobileErrors.notFound('Conversation');
    }

    if (!conversation.members.includes(session.userId)) {
      return MobileErrors.forbidden();
    }

    await messagingService.markAsRead(conversationId, session.userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.api.error('Error marking conversation as read', { action }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}
