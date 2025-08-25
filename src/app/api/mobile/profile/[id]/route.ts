import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { getSessionFromMobileApiRequest } from '@/lib/session/mobile-session';
import { userService } from '@/dal/services/user-service';
import { getUserResponse } from '@/dal/dto/mobile-api/responses/user.response';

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

        return NextResponse.json(getUserResponse(user));
    } catch (error) {
        console.error('Error getting user profile:', error);
        return MobileErrors.internalServerError();
    }
}
