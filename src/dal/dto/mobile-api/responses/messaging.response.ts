export interface ConversationListItemResponse {
  id: string;
  type: 'group' | 'private';
  channel_id: string;
  name: string;
  image?: string;
  emoji?: string;
  members: string[];
  last_message?: {
    text: string;
    sender_name: string;
    sent_at: string;
    type: 'user' | 'system';
  };
  unread_count: number;
}

export interface MessageResponse {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_photo_id?: string;
  text: string;
  type: 'user' | 'system';
  created_at: string;
}
