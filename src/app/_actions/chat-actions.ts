"use server"

import { chatService } from '@/dal/services/chat-service';
import { eventService } from '@/dal/services/event-service';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

export async function sendMessage(message: string) {
  const identity_id = await getIdentity();
  if (!identity_id) {
    return { success: false, error: 'No identity found' };
  }
  // Add user message
  await chatService.addMessage(message, 'user', identity_id);

  // Get upcoming events for context
  const events = await eventService.getAllUpcomingActiveEvents();

  // Generate AI response
  const aiResponse = await chatService.generateAIResponse(message, identity_id, events, false);
  
  revalidatePath('/chat');
  
  return { 
    success: true, 
    aiResponse,
  };
}

async function writeIdentityToCookie(id: string) {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  const cookieStore = await cookies()
  cookieStore.set("vently-chat-id", id, {
    httpOnly: true,
    secure: true,
    expires: expires,
    sameSite: 'lax',
    path: '/',
  })
}

async function getIdentity() {
  const session = await getSession();
  if (!session) {
    const cookie_id = (await cookies()).get("vently-chat-id")?.value
    if (cookie_id) {
      console.log('cookie_id', cookie_id);
      return cookie_id;
    }
    const new_id = uuidv4();
    writeIdentityToCookie(new_id);
    return new_id;
  }

  return session.phoneNumber;
}

export async function getConversation() {
  const identity_id = await getIdentity();
  if (!identity_id) {
    return { success: false, error: 'No identity found' };
  }
  const conversation = await chatService.getConversation(identity_id);
  if (!conversation) {
    throw new Error('Conversation not found');
  }

  return { success: true, conversation };
}


export async function deleteConversation() {
  const identity_id = await getIdentity();
  if (!identity_id) {
    return { success: false, error: 'No identity found' };
  }
  const deleted = await chatService.deleteConversation(identity_id);
  revalidatePath('/chat');
  
  return { success: deleted };
} 