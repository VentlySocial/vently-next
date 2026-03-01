import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { messagingService } from '@/dal/services/mobile/messaging-service';
import { userService } from '@/dal/services/user-service';
import { MessageResponse } from '@/dal/dto/mobile-api/responses/messaging.response';
import { logger } from '@/lib/logger';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id?: string }> },
) {
  const action = 'mobile-chat-messages-list';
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

    // Parse pagination params
    const searchParams = request.nextUrl.searchParams;
    const cursorParam = searchParams.get('cursor');
    const limitParam = searchParams.get('limit');
    const cursor = cursorParam ? new Date(cursorParam) : undefined;
    const parsedLimit = limitParam ? parseInt(limitParam, 10) : 50;
    const limit = Number.isNaN(parsedLimit) ? 50 : Math.min(parsedLimit, 100);

    const result = await messagingService.getMessages(conversationId, cursor, limit);

    // Batch fetch sender info for all messages
    const senderIds = [...new Set(result.messages.map((m) => m.sender_id))];
    const senderMap = new Map<string, { name: string; photo_id?: string }>();
    for (const senderId of senderIds) {
      if (senderId === '000000000000000000000000') {
        senderMap.set(senderId, { name: 'System' });
        continue;
      }
      const sender = await userService.getUserById(senderId);
      senderMap.set(senderId, {
        name: sender?.first_name ?? 'Unknown',
        photo_id: sender?.profile_photo_id,
      });
    }

    const messages: MessageResponse[] = result.messages.map((m) => {
      const sender = senderMap.get(m.sender_id);
      return {
        id: m.id!,
        sender_id: m.sender_id,
        sender_name: sender?.name ?? 'Unknown',
        sender_photo_id: sender?.photo_id,
        text: m.text,
        type: m.type,
        created_at: m.created_at!.toISOString(),
      };
    });

    return NextResponse.json({ messages, has_more: result.has_more });
  } catch (error) {
    logger.api.error('Error listing messages', { action }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id?: string }> },
) {
  const action = 'mobile-chat-messages-send';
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

    const body = await request.json();
    if (!body.text || typeof body.text !== 'string' || body.text.trim().length === 0) {
      return MobileErrors.badRequest('Message text is required');
    }

    const message = await messagingService.sendMessage(
      conversationId,
      session.userId,
      body.text.trim(),
    );

    const sender = await userService.getUserById(session.userId);

    const response: MessageResponse = {
      id: message.id!,
      sender_id: message.sender_id,
      sender_name: sender?.first_name ?? 'Unknown',
      sender_photo_id: sender?.profile_photo_id,
      text: message.text,
      type: message.type,
      created_at: message.created_at!.toISOString(),
    };

    logger.api.info('Message sent', { action }, { userId: session.userId, conversationId });
    return NextResponse.json({ message: response }, { status: 201 });
  } catch (error) {
    logger.api.error('Error sending message', { action }, {
      error: error instanceof Error ? error.message : String(error),
    });
    return MobileErrors.internalServerError();
  }
}
