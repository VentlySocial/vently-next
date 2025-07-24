import { BaseDTO } from "./base.dto";

// ============================================================================
// INTERFACES - CHAT DTOs
// ============================================================================

export interface ChatMessageDTO {
    id?: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
}

export interface ChatConversationDTO extends BaseDTO {
    id?: string;
    title: string;
    messages: ChatMessageDTO[];
    identity_id?: string;
    conversation_type: 'web' | 'sms';
    created_at: Date;
    updated_at: Date;
} 