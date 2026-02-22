import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { userService } from '@/dal/services/user-service';
import { getUserResponse } from '@/dal/dto/mobile-api/responses/user.response';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id?: string }> }) {
    try {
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
        logger.api.error('Error getting user profile', { action: 'mobile-profile-get-by-id' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
