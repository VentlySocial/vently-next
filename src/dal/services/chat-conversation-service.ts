import 'server-only'

import { ChatConversationModel, ChatConversationDocument, ChatConversationDocumentToDTO, ChatConversationDTOToChatConversationDocument } from '@/infrastructure/mongodb/models/chat-conversation';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { ChatConversationDTO, ChatMessageDTO } from '../dto/chat.dto';

export class ChatConversationService extends BaseService<ChatConversationDTO, ChatConversationDocument, typeof ChatConversationDocumentToDTO, typeof ChatConversationDTOToChatConversationDocument> {

    constructor() {
        super(ChatConversationModel, ChatConversationDocumentToDTO, ChatConversationDTOToChatConversationDocument);
    }

    async getOrCreateConversationByIdentityId(identityId: string, conversationType: 'web' | 'sms' = 'web'): Promise<ChatConversationDTO> {
        try {
            const conversation = await this.findOne({ identity_id: identityId, conversation_type: conversationType });
            if (conversation)
                return conversation;

            const now = new Date();
            const newConversation: ChatConversationDTO = {
                title: 'New Conversation',
                messages: [],
                identity_id: identityId,
                conversation_type: conversationType,
                created_at: now,
                updated_at: now,
            };
            return await this.create(newConversation);
        } catch (error) {
            console.error('Failed to get or create conversation by identityId', error);
            throw new ServiceError('Failed to get or create conversation by identityId');
        }
    }
    
    /**
     * Add a message to a conversation
     * @param conversationId - The ID of the conversation
     * @param message - The message to add
     * @returns The updated conversation
     */
    async addMessage(identity_id: string, message: ChatMessageDTO, conversationType: 'web' | 'sms' = 'web'): Promise<ChatConversationDTO> {
        try {
            const conversation = await this.getOrCreateConversationByIdentityId(identity_id, conversationType);
            if (!conversation) {
                throw new ServiceError('Conversation not found');
            }

            // Add the new message
            conversation.messages.push(message);
            conversation.updated_at = new Date();

            // Update title if this is the first user message
            if (conversation.messages.length === 1 && message.role === 'user') {
                conversation.title = message.content.length > 50 ? message.content.substring(0, 50) + '...' : message.content;
            }

            const updatedConversation = await this.update(conversation.id!, conversation);
            if (!updatedConversation) {
                throw new ServiceError('Failed to update conversation');
            }

            return updatedConversation;
        } catch (error) {
            if (error instanceof ServiceError) {
                throw error;
            }
            console.error('Failed to add message to conversation', error);
            throw new ServiceError('Failed to add message to conversation');
        }
    }

    /**
     * Delete a conversation
     * @param conversationId - The ID of the conversation to delete
     * @returns True if deleted, false if not found
     */
    async deleteConversation(conversationId: string): Promise<boolean> {
        try {
            const deletedConversation = await this.deleteById(conversationId);
            return deletedConversation !== null;
        } catch (error) {
            console.error('Failed to delete conversation', error);
            throw new ServiceError('Failed to delete conversation');
        }
    }

    /**
     * Get all conversations for admin
     * @returns All conversations
     */
    async getAllConversationsForAdmin(): Promise<ChatConversationDTO[]> {
        try {
            return await this.find({});
        } catch (error) {
            console.error('Failed to get all conversations for admin', error);
            throw new ServiceError('Failed to get all conversations for admin');
        }
    }
}

// Export a singleton instance
export const chatConversationService = new ChatConversationService(); 