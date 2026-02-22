import "server-only"

import { NextRequest, NextResponse } from "next/server";
import { StreamChat, Event as StreamChatEvent } from "stream-chat";
import { config } from "@/configs/config";
import { processNewMessageWebhook } from "@/infrastructure/streamchat/chatService";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
    const action = 'mobile-chat-webhook';
    try {
        const rawBody = await req.text();

        // Collect possible signature header names (Stream has used different ones historically)
        const signature =
            req.headers.get("x-stream-signature") ||
            req.headers.get("x-signature") ||
            req.headers.get("x-razorpay-signature");

        if (!signature) {
            return NextResponse.json({ error: "Missing signature header" }, { status: 400 });
        }

        const client = StreamChat.getInstance(config.streamChat.apiKey, config.streamChat.secretKey);

        // Verify the webhook payload using Stream Chat SDK (HMAC SHA256)
        const isValid = client.verifyWebhook(rawBody, signature);
        if (!isValid) {
            return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
        }

        const event = JSON.parse(rawBody) as StreamChatEvent;

        logger.api.debug('Stream Chat webhook event', { action }, { eventType: event.type });

        // Minimal handling; extend as needed
        switch (event.type) {
            case "message.new":
                await processNewMessageWebhook(event);
            default:
                break;
        }

        return NextResponse.json({ received: true });
    } catch (err) {
        logger.api.error('Stream Chat webhook error', { action }, {
            error: err instanceof Error ? err.message : String(err),
        });
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({ message: "Stream Chat webhook endpoint is active", status: "ok" });
}


