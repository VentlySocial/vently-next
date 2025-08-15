import { NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { userService } from '@/dal/services/user-service';

export async function GET() {
    try {
        // Get all public users who have logged in recently
        const publicUsers = await userService.getPublicActivePeople();

        const profiles = publicUsers.map((user) => {
            return {
                id: user.id,
                name: user.first_name + ' ' + user.last_name,
                photo_id: user.profile_photo_id,
                profile_visibility: user.profile_visibility,
                status: user.status,
                has_logged_in: user.has_logged_in,
                date_created: user.date_created
            }
        })


        return NextResponse.json({ profiles });
    } catch (error) {
        console.error('Error getting public profiles:', error);
        return MobileErrors.internalServerError();
    }
}

