import 'server-only'

import OpenAI from "openai";
import { config } from "@/configs/config";
import { EventDTO } from '@/dal/dto/event.dto';
import { chatConversationService } from './chat-conversation-service';
import { ChatConversationDTO, ChatMessageDTO } from '@/dal/dto/chat.dto';
import { userService } from '@/dal/services/user-service';

// Legacy interfaces for backward compatibility
export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  created_at: Date;
  updated_at: Date;
}

export class ChatService {
  private static instance: ChatService;

  private constructor() {}

  public static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService();
    }
    return ChatService.instance;
  }

  /**
   * Get a conversation by ID
   */
  public async getConversation(identity_id: string, conversationType: 'web' | 'sms' = 'web'): Promise<ChatConversation | null> {
    const conversation = await chatConversationService.getOrCreateConversationByIdentityId(identity_id, conversationType);
    return conversation ? this.convertToLegacyFormat(conversation) : null;
  }

  /**
   * Add a message to a conversation
   */
  public async addMessage(content: string, role: 'user' | 'assistant', identity_id: string): Promise<ChatMessage> {
    const message: ChatMessageDTO = {
      content,
      role,
      timestamp: new Date(),
    };

    const updatedConversation = await chatConversationService.addMessage(identity_id, message);
    
    // Return the last message (which should be the one we just added)
    const lastMessage = updatedConversation.messages[updatedConversation.messages.length - 1];
    
    return {
      id: lastMessage.id!,
      content: lastMessage.content,
      role: lastMessage.role,
      timestamp: lastMessage.timestamp,
    };
  }

  /**
   * Generate AI response with event context
   */
  public async generateAIResponse(
    userMessage: string, 
    identity_id: string,
    events: EventDTO[],
    isSMS = false
  ): Promise<string> {
    const conversation = await chatConversationService.getOrCreateConversationByIdentityId(identity_id);

    let user_name = "";

    const user = await userService.getUserByPhoneNumber(identity_id);
    if (user) {
      user_name = user.first_name;
    }

    const client = new OpenAI({ apiKey: config.openai.key });

    // Prepare event context
    const eventContext = this.formatEventContext(events);
    
    // Prepare conversation history
    const conversationHistory = conversation?.messages
      .slice(-10) // Keep last 10 messages for context
      .map(msg => ({ role: msg.role, content: msg.content }));

    const systemPrompt = `You are Vently, an AI assistant for a nightlife events platform. You help users discover and learn about upcoming events in San Francisco. You are gen z friendly. Don't be afraid to occasionally use slang and emojis. You are fun and hip and cool and helpful. You are Vently.

Current Event Context:
${eventContext}

Your role is to:
1. Help users find events based on their preferences (music genre, date, location, etc.)
2. Provide information about specific events
3. Answer questions about the nightlife scene in SF
4. Be friendly, helpful, and knowledgeable about events

Keep responses concise and engaging. If you don't have information about a specific event, let the user know and suggest they check the main events page.

` + (user_name ? `You are talking to ${user_name}. You should address them by name.` : "");

const systemPromptWeb = `Your response should be formatted as markdown. Whenever you reference an event you should turn the event name into a link to the event's page. You can use markdown's link syntax to do this. For example: [Event Name](https://${config.debug.enabled ? 'dev' : 'www'}.vently.com/e/123456)`


const smsPrompt = "Your responses should be plain text. Do not use markdown formatting for your responses.Critically, you are communicating via SMS. Your response must be less than 160 characters so be concise and to the point. This is very important.  Do not send a link to an event unless specifically asked for it."

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt + (isSMS ? smsPrompt : systemPromptWeb) },
          ...conversationHistory,
          { role: "user", content: userMessage }
        ],
        max_tokens: 2500,
        temperature: 0.7,
      });

      const aiResponse = response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response at the moment.";
      
      // Add the AI response to the conversation
      await this.addMessage(aiResponse, 'assistant', identity_id);
      
      return aiResponse;
    } catch (error) {
      console.error('Error generating AI response:', error);
      const fallbackResponse = "I'm having trouble connecting right now. Please try again in a moment.";
      await this.addMessage(fallbackResponse, 'assistant', identity_id);
      return fallbackResponse;
    }
  }

  /**
   * Format events into context for the AI
   */
  private formatEventContext(events: EventDTO[]): string {
    if (events.length === 0) {
      return "No upcoming events available at the moment.";
    }

    const eventSummaries = events.slice(0, 20).map(event => {
      const date = new Date(event.event_times.start_date).toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
      
      const location = event.location?.name || event.geo_area_name || 'Location TBD';
      
      return `---EVENT---\nEvent name: ${event.name} \nEvent date: ${date}\nEvent location: ${location}\nEvent description: ${event.description}\nEvent page: ${event.third_party_ticketing_details?.event_page_url}\n---END EVENT---\n\n`;
    });

    return `Upcoming Events:\n${eventSummaries.join('\n')}`;
  }

  /**
   * Delete a conversation
   */
  public async deleteConversation(conversationId: string): Promise<boolean> {
    return await chatConversationService.deleteConversation(conversationId);
  }

  /**
   * Clear all conversations (useful for testing)
   */
  public async clearAllConversations(): Promise<void> {
    await chatConversationService.clear();
  }

  /**
   * Convert ChatConversationDTO to legacy ChatConversation format
   */
  private convertToLegacyFormat(conversation: ChatConversationDTO): ChatConversation {
    return {
      id: conversation.id!,
      title: conversation.title,
      messages: conversation.messages.map(msg => ({
        id: msg.id!,
        content: msg.content,
        role: msg.role,
        timestamp: msg.timestamp,
      })),
      created_at: conversation.created_at,
      updated_at: conversation.updated_at,
    };
  }
}

// Export singleton instance
export const chatService = ChatService.getInstance(); 