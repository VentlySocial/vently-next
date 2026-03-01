import { BaseDTO } from "./base.dto";

export type MessagingConversationType = 'group' | 'private';
export type MessagingMessageType = 'user' | 'system';

export interface MessagingLastMessage {
  text: string;
  sender_id: string;
  sender_name: string;
  sent_at: Date;
  type: MessagingMessageType;
}

export interface MessagingConversationDTO extends BaseDTO {
  type: MessagingConversationType;
  channel_id: string;
  name: string;
  image?: string;
  emoji?: string;
  created_by: string;
  members: string[];
  last_message?: MessagingLastMessage;
  read_state: Record<string, Date>;
}

export interface MessagingMessageDTO extends BaseDTO {
  conversation_id: string;
  sender_id: string;
  text: string;
  type: MessagingMessageType;
}
