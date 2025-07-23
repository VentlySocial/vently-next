import 'server-only'

import OpenAI from "openai";
import { config } from "@/configs/config";
import { EventDTO } from '@/dal/dto/event.dto';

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
  private conversations: Map<string, ChatConversation> = new Map();

  private constructor() {}

  public static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService();
    }
    return ChatService.instance;
  }

  /**
   * Create a new conversation
   */
  public createConversation(conversationId?: string): ChatConversation {
    const cId = conversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const conversation: ChatConversation = {
      id: cId,
      title: 'New Conversation',
      messages: [],
      created_at: new Date(),
      updated_at: new Date(),
    };
    
    this.conversations.set(cId, conversation);
    return conversation;
  }

  /**
   * Get a conversation by ID
   */
  public getConversation(conversationId: string): ChatConversation | undefined {
    return this.conversations.get(conversationId);
  }

  /**
   * Get all conversations for a user
   */
  public getUserConversations(): ChatConversation[] {
    return Array.from(this.conversations.values());
  }

  /**
   * Add a message to a conversation
   */
  public addMessage(conversationId: string, content: string, role: 'user' | 'assistant'): ChatMessage {
    let conversation = this.conversations.get(conversationId);
    if (!conversation) {
      conversation = this.createConversation(conversationId);
    }

    const message: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content,
      role,
      timestamp: new Date(),
    };

    conversation.messages.push(message);
    conversation.updated_at = new Date();
    
    // Update title if this is the first user message
    if (conversation.messages.length === 1 && role === 'user') {
      conversation.title = content.length > 50 ? content.substring(0, 50) + '...' : content;
    }

    return message;
  }

  /**
   * Generate AI response with event context
   */
  public async generateAIResponse(
    conversationId: string, 
    userMessage: string, 
    events: EventDTO[],
    isSMS = false
  ): Promise<string> {
    let conversation = this.conversations.get(conversationId);
    if (!conversation) {
      conversation = this.createConversation(conversationId);
    }

    const client = new OpenAI({ apiKey: config.openai.key });

    // Prepare event context
    const eventContext = this.formatEventContext(events);
    
    // Prepare conversation history
    const conversationHistory = conversation.messages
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

`;

const systemPromptWeb = `Your response should be formatted as markdown. Whenever you reference an event you should turn the event name into a link to the event's page on Vently.com. You can use markdown's link syntax to do this. For example: [Event Name](https://${config.debug.enabled ? 'dev' : 'www'}.vently.com/e/123456)`


const smsPrompt = "Your responses should primarily be plain text. Do not use markdown formatting for your responses.Critically, you are communicating via SMS. Your response must be less than 160 characters so be concise and to the point. This is very important.  Whenever you reference an event you should turn the event name into a link to the event's page on Vently.com. You can format the link like this: <a href='https://www.vently.com/e/123456'>Event Name</a>"

    try {
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt + (isSMS ? smsPrompt : systemPromptWeb) },
          ...conversationHistory,
          { role: "user", content: userMessage }
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      const aiResponse = response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response at the moment.";
      
      // Add the AI response to the conversation
      this.addMessage(conversationId, aiResponse, 'assistant');
      
      return aiResponse;
    } catch (error) {
      console.error('Error generating AI response:', error);
      const fallbackResponse = "I'm having trouble connecting right now. Please try again in a moment.";
      this.addMessage(conversationId, fallbackResponse, 'assistant');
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
      const date = new Date(event.event_times.start_date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
      
      const location = event.location?.name || event.geo_area_name || 'Location TBD';
      
      return `---EVENT---\nEvent name: ${event.name} \nEvent date: ${date}\nEvent location: ${location}\nEvent description: ${event.description}\nEvent page: https://${config.debug.enabled ? 'dev' : 'www'}.vently.com/e/${event.id}\n---END EVENT---\n\n`;
    });

    return `Upcoming Events:\n${eventSummaries.join('\n')}`;
  }

  /**
   * Delete a conversation
   */
  public deleteConversation(conversationId: string): boolean {
    return this.conversations.delete(conversationId);
  }

  /**
   * Clear all conversations (useful for testing)
   */
  public clearAllConversations(): void {
    this.conversations.clear();
  }
}

// Export singleton instance
export const chatService = ChatService.getInstance(); 