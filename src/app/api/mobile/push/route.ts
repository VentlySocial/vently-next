import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { mobilePushService } from '@/dal/services';
import { MobilePlatform } from '@/dal/dto/mobile-push.dto';
import { logger } from '@/lib/logger';

interface RegisterPushTokenRequest {
    token: string;
    platform: MobilePlatform;
}

export async function POST(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const body: RegisterPushTokenRequest = await request.json();

        if (!body.token || !body.platform) {
            return MobileErrors.badRequest('Token and platform are required');
        }

        // Validate token format (basic validation)
        if (typeof body.token !== 'string' || body.token.trim().length === 0) {
            return MobileErrors.badRequest('Invalid push token');
        }

        const result = await mobilePushService.upsertToken(session.userId, body.platform, body.token);

        return NextResponse.json({ success: result });
    } catch (error) {
        logger.api.error('Error registering push token', { action: 'mobile-push-register' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const result = await mobilePushService.deactivateAllUserTokens(session.userId);

        return NextResponse.json({ success: result });
    } catch (error) {
        logger.api.error('Error deleting push token', { action: 'mobile-push-delete' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}