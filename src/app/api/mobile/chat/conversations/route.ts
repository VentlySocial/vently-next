import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { messagingService } from '@/dal/services/mobile/messaging-service';
import { userService } from '@/dal/services/user-service';
import { ConversationListItemResponse } from '@/dal/dto/mobile-api/responses/messaging.response';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  const action = 'mobile-chat-conversations-list';
  try {
    const session = await getSessionFromMobileApiRequest(request);
    if (!session) {
      return MobileErrors.unauthorized();
    }

    const user = await userService.getUserById(session.userId);
    const blockedUserIds = user?.blocked_user_ids ?? [];

    const conversations = await messagingService.getConversationsForUser(
      session.userId,
      blockedUserIds,
    );

    const response: ConversationListItemResponse[] = conversations.map((c) => ({
      id: c.id!,
      type: c.type,
      channel_id: c.channel_id,
      name: c.name,
      image: c.image,
      emoji: c.emoji,
      members: c.members,
      last_message: c.last_message
        ? {
            text: c.last_message.text,
            sender_name: c.last_message.sender_name,
            sent_at: c.last_message.sent_at.toISOString(),
            type: c.last_message.type,
          }
        : undefined,
      unread_count: c.unread_count,
    }));

    logger.api.info('Conversations listed', { action }, { userId: session.userId, count: response.length });
    return NextResponse.json({ conversations: response });
  } catch (error) {
    logger.api.error('Error listing conversations', { action }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}
