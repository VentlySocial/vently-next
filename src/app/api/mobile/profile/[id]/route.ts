import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { userService } from '@/dal/services/user-service';
import { UserResponse } from '@/dal/dto/mobile-api/responses/user.response';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
        const session = await getSessionFromMobileApiRequest(request);
        if (!session) {
            return MobileErrors.unauthorized();
        }

        const { id } = await params;
        if (!id) {
            return MobileErrors.badRequest('User ID is required');
        }

        const userId = id;
        
        const user = await userService.getUserById(userId);
        if (!user) {
            return MobileErrors.notFound('User not found');
        }
    
        const userResponse: UserResponse = {
            id: user.id ?? '',
            name: (user.first_name + ' ' + user.last_name).trim(),
            instagram: user.instagram,
            profile_photo_id: user.profile_photo_id,
            profile_visibility: user.profile_visibility,
            status: user.status,
            has_logged_in: user.has_logged_in,
            date_created: user.date_created
        }

        return NextResponse.json(userResponse);
    } catch (error) {
        console.error('Error getting user profile:', error);
        return MobileErrors.internalServerError();
    }
}
