import 'server-only'

import { BaseService, ServiceError } from '@/dal/services/base-service';
import { MessagingConversationDTO, MessagingMessageDTO } from '@/dal/dto/messaging.dto';
import {
  MessagingConversationDocument,
  MessagingConversationDocumentToDTO,
  MessagingConversationDTOToDocument,
  MessagingConversationModel,
} from '@/infrastructure/mongodb/models/mobile/messaging-conversation';
import {
  MessagingMessageDocument,
  MessagingMessageDocumentToDTO,
  MessagingMessageModel,
} from '@/infrastructure/mongodb/models/mobile/messaging-message';
import { getEmojiUrl } from '@/infrastructure/openai/emoji-gen';
import { userService } from '@/dal/services/user-service';
import { sendToUsers } from '@/infrastructure/firebase/notifications-service';
import { toMongooseId } from '@/infrastructure/mongodb/utils/mongooseId';
import { after } from 'next/server';
import { Types } from 'mongoose';

// Sentinel ObjectId for system messages (all zeros)
const SYSTEM_USER_ID = '000000000000000000000000';

export class MessagingService extends BaseService<
  MessagingConversationDTO,
  MessagingConversationDocument,
  typeof MessagingConversationDocumentToDTO,
  typeof MessagingConversationDTOToDocument
> {
  constructor() {
    super(
      MessagingConversationModel,
      MessagingConversationDocumentToDTO,
      MessagingConversationDTOToDocument,
    );
  }

  // === CONVERSATION MANAGEMENT ===

  async createGroupConversation(
    channelId: string,
    creatorId: string,
    name: string,
    emoji: string,
  ): Promise<MessagingConversationDTO> {
    await this.ensureConnection();

    const now = new Date();
    const readState = new Map<string, Date>();
    readState.set(creatorId, now);

    const doc = await MessagingConversationModel.findOneAndUpdate(
      { channel_id: channelId, type: 'group' },
      {
        $setOnInsert: {
          _id: new Types.ObjectId(),
          type: 'group',
          channel_id: channelId,
          name,
          image: getEmojiUrl(emoji),
          emoji,
          created_by: toMongooseId(creatorId),
          members: [toMongooseId(creatorId)],
          read_state: readState,
          created_at: now,
        },
        $set: { updated_at: now },
      },
      { upsert: true, new: true },
    );

    return MessagingConversationDocumentToDTO(doc!);
  }

  async getOrCreatePrivateConversation(
    userId: string,
    targetUserId: string,
  ): Promise<MessagingConversationDTO> {
    await this.ensureConnection();

    const user = await userService.getUserById(userId);
    const targetUser = await userService.getUserById(targetUserId);

    if (!user || !targetUser) {
      throw new ServiceError('User not found');
    }

    // Check blocking in both directions
    if (user.blocked_user_ids?.includes(targetUserId) || targetUser.blocked_user_ids?.includes(userId)) {
      throw new ServiceError('Cannot create conversation with blocked user');
    }

    const channelId = [userId, targetUserId].sort().join('-');
    const now = new Date();
    const readState = new Map<string, Date>();
    readState.set(userId, now);
    readState.set(targetUserId, now);

    const doc = await MessagingConversationModel.findOneAndUpdate(
      { channel_id: channelId, type: 'private' },
      {
        $setOnInsert: {
          _id: new Types.ObjectId(),
          type: 'private',
          channel_id: channelId,
          name: user.first_name + ' & ' + targetUser.first_name,
          created_by: toMongooseId(userId),
          members: [toMongooseId(userId), toMongooseId(targetUserId)],
          read_state: readState,
          created_at: now,
        },
        $set: { updated_at: now },
      },
      { upsert: true, new: true },
    );

    return MessagingConversationDocumentToDTO(doc!);
  }

  async getConversationByChannelId(
    channelId: string,
    type: 'group' | 'private',
  ): Promise<MessagingConversationDTO | null> {
    await this.ensureConnection();
    const doc = await MessagingConversationModel.findOne({ channel_id: channelId, type });
    return doc ? MessagingConversationDocumentToDTO(doc) : null;
  }

  async getConversationById(conversationId: string): Promise<MessagingConversationDTO | null> {
    return this.findById(conversationId);
  }

  // === MEMBER MANAGEMENT ===

  async addMember(channelId: string, memberId: string): Promise<void> {
    await this.ensureConnection();

    await MessagingConversationModel.findOneAndUpdate(
      { channel_id: channelId, type: 'group' },
      {
        $addToSet: { members: toMongooseId(memberId) },
        $set: { [`read_state.${memberId}`]: new Date() },
      },
    );
  }

  async removeMember(channelId: string, memberId: string): Promise<void> {
    await this.ensureConnection();

    await MessagingConversationModel.findOneAndUpdate(
      { channel_id: channelId, type: 'group' },
      {
        $pull: { members: toMongooseId(memberId) },
        $unset: { [`read_state.${memberId}`]: '' },
      },
    );
  }

  // === MESSAGING ===

  async sendMessage(
    conversationId: string,
    senderId: string,
    text: string,
    type: 'user' | 'system' = 'user',
  ): Promise<MessagingMessageDTO> {
    await this.ensureConnection();

    const now = new Date();

    // Look up sender name
    let senderName = 'System';
    if (senderId !== SYSTEM_USER_ID) {
      const sender = await userService.getUserById(senderId);
      senderName = sender?.first_name ?? 'Unknown';
    }

    // Insert message
    const messageDoc = new MessagingMessageModel({
      _id: new Types.ObjectId(),
      conversation_id: toMongooseId(conversationId),
      sender_id: toMongooseId(senderId),
      text,
      type,
      created_at: now,
    });
    await messageDoc.save();

    // Update last_message on conversation (only if this message is newer)
    const conversation = await MessagingConversationModel.findOneAndUpdate(
      {
        _id: toMongooseId(conversationId),
        $or: [
          { last_message: { $exists: false } },
          { 'last_message.sent_at': { $lt: now } },
        ],
      },
      {
        $set: {
          last_message: {
            text,
            sender_id: toMongooseId(senderId),
            sender_name: senderName,
            sent_at: now,
            type,
          },
          updated_at: now,
        },
      },
      { new: true },
    );

    // Trigger push notification asynchronously
    if (conversation && type === 'user') {
      const conversationDTO = MessagingConversationDocumentToDTO(conversation);
      after(() => this.notifyNewMessage(conversationDTO, MessagingMessageDocumentToDTO(messageDoc), senderName));
    }

    return MessagingMessageDocumentToDTO(messageDoc);
  }

  async sendSystemMessage(channelId: string, text: string): Promise<void> {
    await this.ensureConnection();

    const conversation = await MessagingConversationModel.findOne({ channel_id: channelId, type: 'group' });
    if (!conversation) return;

    await this.sendMessage(conversation._id.toString(), SYSTEM_USER_ID, text, 'system');
  }

  // === QUERIES ===

  async getConversationsForUser(
    userId: string,
    blockedUserIds: string[] = [],
  ): Promise<(MessagingConversationDTO & { unread_count: number })[]> {
    await this.ensureConnection();

    const conversations = await MessagingConversationModel.find({
      members: toMongooseId(userId),
    }).sort({ 'last_message.sent_at': -1 });

    // Filter out private conversations with blocked users
    const filteredConversations = conversations.filter((doc) => {
      if (doc.type === 'private' && blockedUserIds.length > 0) {
        const members = doc.members.map((m) => m.toString());
        const otherMember = members.find((m) => m !== userId);
        if (otherMember && blockedUserIds.includes(otherMember)) {
          return false;
        }
      }
      return true;
    });

    if (filteredConversations.length === 0) {
      return [];
    }

    // Build $or conditions for unread counts - one per conversation
    const orConditions: Record<string, unknown>[] = [];
    const conversationReadState = new Map<string, Date | null>();

    for (const doc of filteredConversations) {
      const dto = MessagingConversationDocumentToDTO(doc);
      const lastRead = dto.read_state[userId];
      const conversationId = toMongooseId(dto.id!);
      conversationReadState.set(dto.id!, lastRead ?? null);

      if (lastRead) {
        orConditions.push({
          conversation_id: conversationId,
          created_at: { $gt: lastRead },
        });
      } else if (dto.last_message) {
        orConditions.push({
          conversation_id: conversationId,
        });
      }
    }

    // Compute all unread counts with a single aggregation query
    const unreadCountMap = new Map<string, number>();

    if (orConditions.length > 0) {
      const unreadAggregation = await MessagingMessageModel.aggregate([
        { $match: { $or: orConditions } },
        { $group: { _id: '$conversation_id', count: { $sum: 1 } } },
      ]);

      for (const agg of unreadAggregation) {
        unreadCountMap.set(agg._id.toString(), agg.count);
      }
    }

    // Build results
    const results: (MessagingConversationDTO & { unread_count: number })[] = [];

    for (const doc of filteredConversations) {
      const dto = MessagingConversationDocumentToDTO(doc);
      const unreadCount = unreadCountMap.get(dto.id!) ?? 0;
      results.push({ ...dto, unread_count: unreadCount });
    }

    return results;
  }

  async getMessages(
    conversationId: string,
    cursor?: Date,
    limit: number = 50,
  ): Promise<{ messages: MessagingMessageDTO[]; has_more: boolean }> {
    await this.ensureConnection();

    const query: Record<string, unknown> = {
      conversation_id: toMongooseId(conversationId),
    };

    if (cursor) {
      query.created_at = { $lt: cursor };
    }

    const docs = await MessagingMessageModel
      .find(query)
      .sort({ created_at: -1 })
      .limit(limit + 1);

    const hasMore = docs.length > limit;
    const messages = docs.slice(0, limit).map(MessagingMessageDocumentToDTO);

    return { messages, has_more: hasMore };
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    await this.ensureConnection();

    await MessagingConversationModel.findByIdAndUpdate(
      toMongooseId(conversationId),
      { $set: { [`read_state.${userId}`]: new Date() } },
    );
  }

  // === BLOCKING ===

  async blockUser(blockingUserId: string, blockedUserId: string): Promise<void> {
    // The user-service already handles blocked_user_ids on the User model.
    // For chat, we don't need to remove the conversation — it will be filtered
    // out from the conversation list query via the blockedUserIds parameter.
    // This method is kept for API compatibility with the existing chatService.
  }

  // === PUSH NOTIFICATIONS (private) ===

  private async notifyNewMessage(
    conversation: MessagingConversationDTO,
    message: MessagingMessageDTO,
    senderName: string,
  ): Promise<void> {
    try {
      if (conversation.type === 'group') {
        // Get plan name for notification title
        const userIds = conversation.members.filter((m) => m !== message.sender_id);
        if (userIds.length === 0) return;

        await sendToUsers({
          userIds,
          notification: {
            title: conversation.name,
            body: message.text,
          },
          data: {
            channelId: 'messaging:' + conversation.channel_id,
          },
        });
      } else if (conversation.type === 'private') {
        const otherUserId = conversation.members.find((m) => m !== message.sender_id);
        if (!otherUserId) return;

        await sendToUsers({
          userIds: [otherUserId],
          notification: {
            title: senderName || 'New Message',
            body: message.text,
          },
        });
      }
    } catch (error) {
      console.error('Failed to send push notification for new message:', error);
    }
  }
}

export const messagingService = new MessagingService();
