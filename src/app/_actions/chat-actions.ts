"use server"

import { chatService } from '@/dal/services/chat-service';
import { eventService } from '@/dal/services/event-service';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

export async function createNewConversation() {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  const conversation = chatService.createConversation();
  revalidatePath('/chat');
  
  return { success: true, conversationId: conversation.id };
}

export async function sendMessage(conversationId: string, message: string) {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  // Add user message
  chatService.addMessage(conversationId, message, 'user');

  // Get upcoming events for context
  const events = await eventService.getAllUpcomingActiveEvents();

  // Generate AI response
  const aiResponse = await chatService.generateAIResponse(conversationId, message, events);
  
  revalidatePath('/chat');
  
  return { 
    success: true, 
    aiResponse,
    conversationId 
  };
}

export async function getConversation(conversationId: string) {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  const conversation = chatService.getConversation(conversationId);
  if (!conversation) {
    throw new Error('Conversation not found');
  }

  return { success: true, conversation };
}

export async function getUserConversations() {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  const conversations = chatService.getUserConversations();
  return { success: true, conversations };
}

export async function deleteConversation(conversationId: string) {
  const session = await getSession();
  if (!session) {
    throw new Error('User not authenticated');
  }

  const deleted = chatService.deleteConversation(conversationId);
  revalidatePath('/chat');
  
  return { success: deleted };
} 