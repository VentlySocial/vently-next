import { NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { userService } from '@/dal/services/user-service';
import { getUserResponse } from '@/dal/dto/mobile-api/responses/user.response';

export async function GET() {
    try {
        // Get all public users who have logged in recently
        const publicUsers = await userService.getPublicActivePeople();

        const profiles = publicUsers.map((user) => {
            return getUserResponse(user);
        })


        return NextResponse.json({ profiles });
    } catch (error) {
        console.error('Error getting public profiles:', error);
        return MobileErrors.internalServerError();
    }
}

