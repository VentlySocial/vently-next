import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { userService } from '@/dal/services/user-service';
import { UserStatus } from '@/dal/dto/user.dto';
import { UpdateProfileRequest } from '@/dal/dto/mobile-api/requests/update-profile.request';
import { getUserResponse } from '@/dal/dto/mobile-api/responses/user.response';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    const action = 'mobile-profile-get';
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Get profile: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const user = await userService.getUserById(session.userId);
        if (!user) {
            logger.api.error('Get profile: user not found', { action }, { userId: session.userId });
            return MobileErrors.internalServerError();
        }

        logger.api.info('Profile retrieved', { action }, { userId: session.userId });
        return NextResponse.json(getUserResponse(user));
    } catch (error) {
        logger.api.error('Error getting user profile', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}

export async function POST(request: NextRequest) {
    const action = 'mobile-profile-update';
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            logger.api.warn('Update profile: unauthorized', { action });
            return MobileErrors.unauthorized();
        }

        const body: UpdateProfileRequest = await request.json();
        
        if (!body.name || !body.profile_visibility) {
            logger.api.warn('Update profile: missing required fields', { action }, { userId: session.userId });
            return MobileErrors.badRequest('Name and profile visibility are required');
        }

        let firstName = body.name;
        let lastName = '';

        // Split name into first and last name
        if (body.name.includes(' ')) {
            const nameParts = body.name.trim().split(' ');
            firstName = nameParts[0];
            lastName = nameParts.slice(1).join(' ') || '';
        }

        const user = await userService.getUserById(session.userId);
        if (!user) {
            return MobileErrors.internalServerError();
        }

        const updatedUser = await userService.updateUser(session.userId, {
            first_name: firstName,
            last_name: lastName,
            profile_photo_id: body.profile_photo_id,
            profile_visibility: body.profile_visibility,
            status: UserStatus.ACTIVE,
            instagram: body.instagram,
            has_logged_in: true,
            notify_of_nearby_plans: body.notify_of_nearby_plans ?? true
        });

        if (!updatedUser) {
            return MobileErrors.internalServerError();
        }

        logger.api.info('Profile updated', { action }, { userId: session.userId });
        return NextResponse.json(getUserResponse(updatedUser));
    } catch (error) {
        logger.api.error('Error updating user profile', { action }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
