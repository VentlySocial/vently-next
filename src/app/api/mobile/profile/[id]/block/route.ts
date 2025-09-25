import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { MobileErrors } from '@/lib/mobile-errors';
import { userService } from '@/dal/services/user-service';
import { blockUserOnChat } from '@/infrastructure/streamchat/chatService';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const { id } = await params;
        if (!id) return MobileErrors.badRequest('User ID is required');

        const session = await getSessionFromMobileApiRequest(request);
        if (!session) return MobileErrors.unauthorized();

        if (session.userId === id) return MobileErrors.badRequest('Cannot block yourself');

        const target = await userService.getUserById(id);
        if (!target) return MobileErrors.notFound('User');

        await userService.blockUser(session.userId, id);
        await blockUserOnChat(session.userId, id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error blocking user:', error);
        return MobileErrors.internalServerError();
    }
}