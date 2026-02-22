import { NextRequest, NextResponse } from 'next/server';
import twilio from 'twilio';
import { chatService } from '@/dal/services/chat-service';
import { eventService } from '@/dal/services/event-service';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  try {
    // Get the raw body for signature validation
    const body = await req.text();

    // Parse the form data
    const formData = new URLSearchParams(body);
    const from = formData.get('From');
    const bodyText = formData.get('Body');

    if (!from || !bodyText) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Normalize phone number for conversation ID
    const normalizedPhone = normalizePhoneNumber(from);

    // Get upcoming events for context
    const events = await eventService.getAllUpcomingActiveEvents();

    // Add user message to conversation
    await chatService.addMessage(bodyText, 'user', normalizedPhone);

    // Generate AI response
    const aiResponse = await chatService.generateAIResponse(
      bodyText,
      normalizedPhone,
      events,
      true
    );

    // Create Twilio response
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(aiResponse);

    return new NextResponse(twiml.toString(), {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });

  } catch (error) {
    logger.api.error('Error processing Twilio webhook', { action: 'chat-twilio-webhook' }, {
      error: error instanceof Error ? error.message : String(error),
    });

    // Return a fallback response
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message("Sorry, I'm having trouble connecting right now. Please try again in a moment.");
    
    return new NextResponse(twiml.toString(), {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  }
}

// Handle GET requests (for webhook verification)
export async function GET() {
  return NextResponse.json({ 
    message: 'Vently AI Chat SMS endpoint is active',
    status: 'ok'
  });
} 