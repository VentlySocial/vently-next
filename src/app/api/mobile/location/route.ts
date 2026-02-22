import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { userService } from '@/dal/services';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const location: PhysicalLocation = await request.json();

        // Update user's last location
        const user = await userService.findById(session.userId);
        if (!user) {
            return MobileErrors.notFound('User not found');
        }

        user.last_location = location;
        await userService.update(session.userId, user);

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.api.error('Error updating location', { action: 'mobile-location-update' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
