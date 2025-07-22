# Twilio Chat Integration Setup

This document explains how to set up and use the Twilio SMS integration with Vently's AI Chat system.

## Overview

The Twilio chat integration allows users to interact with Vently's AI assistant via SMS messages. Users can ask about upcoming events, get recommendations, and receive information about the nightlife scene in San Francisco.

## API Endpoints

### Production Endpoint
- **URL**: `/api/chat`
- **Method**: `POST`
- **Purpose**: Receives Twilio webhooks for incoming SMS messages
- **Security**: Validates Twilio request signatures

### Test Endpoint
- **URL**: `/api/chat/test`
- **Method**: `POST`
- **Purpose**: Test the chat functionality without Twilio webhook validation
- **Body**: `{ message: string, phoneNumber: string }`

## Setup Instructions

### 1. Twilio Configuration

Ensure your Twilio credentials are properly configured in your environment variables:

```bash
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_VERIFY_SERVICE_SID=your_verify_service_sid
```

### 2. Twilio Webhook Configuration

1. Log into your Twilio Console
2. Navigate to Phone Numbers > Manage > Active numbers
3. Select your phone number
4. In the "Messaging" section, set the webhook URL:
   ```
   https://your-domain.com/api/chat
   ```
5. Set the HTTP method to `POST`

### 3. OpenAI Configuration

Ensure your OpenAI API key is configured:

```bash
OPENAI_KEY=your_openai_api_key
```

## How It Works

1. **Message Reception**: When a user sends an SMS to your Twilio number, Twilio sends a webhook to `/api/chat`
2. **Signature Validation**: The endpoint validates the Twilio request signature for security
3. **Conversation Management**: Each phone number gets a unique conversation ID (`sms_<phone_number>`)
4. **Event Context**: The system fetches upcoming events to provide context to the AI
5. **AI Response**: The chat service generates a response using OpenAI's GPT-4o-mini model
6. **SMS Reply**: The response is sent back to the user via Twilio's messaging API

## Features

### Conversation Persistence
- Each phone number maintains its own conversation history
- Conversations are stored in memory (resets on server restart)
- Last 10 messages are used for context

### Event Integration
- Automatically fetches upcoming events from the database
- Provides event information to the AI for context
- Includes event names, dates, genres, and locations

### AI Personality
The AI is configured to be:
- Gen Z friendly with occasional slang and emojis
- Knowledgeable about San Francisco nightlife
- Helpful for event discovery and recommendations
- Concise and engaging in responses

## Testing

### Using the Test Endpoint

You can test the chat functionality using the test endpoint:

```bash
curl -X POST http://localhost:3000/api/chat/test \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What events are happening tonight?",
    "phoneNumber": "+15551234567"
  }'
```

### Admin Interface

Access the chat management interface at `/dev/chat` (admin only) to:
- View all conversations
- Test the chat functionality
- Clear conversations
- Monitor AI responses

## Security Considerations

1. **Twilio Signature Validation**: All incoming webhooks are validated using Twilio's signature verification
2. **Admin Access**: Chat management interface is restricted to Vently admins only
3. **Rate Limiting**: Consider implementing rate limiting for production use
4. **Error Handling**: Graceful fallback responses for API failures

## Troubleshooting

### Common Issues

1. **Invalid Twilio Signature**
   - Check that your `TWILIO_AUTH_TOKEN` is correct
   - Ensure the webhook URL matches exactly

2. **OpenAI API Errors**
   - Verify your `OPENAI_KEY` is valid and has sufficient credits
   - Check OpenAI API status

3. **No Events in Context**
   - Ensure there are upcoming events in the database
   - Check that the event service is working properly

### Logs

Monitor the following logs for debugging:
- Twilio signature validation errors
- OpenAI API errors
- Event service errors
- General webhook processing errors

## Future Enhancements

Potential improvements for the chat system:
- Persistent conversation storage in database
- User authentication and personalization
- Event booking via SMS
- Push notifications for new events
- Integration with user preferences
- Analytics and conversation insights 