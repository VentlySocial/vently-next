import { NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { userService } from '@/dal/services/user-service';
import { getUserResponse } from '@/dal/dto/mobile-api/responses/user.response';
import { logger } from '@/lib/logger';

export async function GET() {
    try {
        // Get all public users who have logged in recently
        const publicUsers = await userService.getPublicActivePeople();

        const profiles = publicUsers.map((user) => {
            return getUserResponse(user);
        })


        return NextResponse.json({ profiles });
    } catch (error) {
        logger.api.error('Error getting public profiles', { action: 'mobile-nearby-profiles' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

