import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { ContactRequest } from '@/dal/dto/mobile-api/requests/contact.request';
import { userService } from '@/dal/services/user-service';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as ContactRequest[];

        const contactResponse = await Promise.all(body.map(async (contact) => {

            let is_on_app = true
            let user = await userService.getUserByPhoneNumber(contact.phone_number);

            if (!user) {
                is_on_app = false
                user = await userService.createUserFromContactListEntry(contact);
            }

            return {
                phone_number: contact.phone_number,
                user_id: user.id,
                name: (user.first_name + ' ' + user.last_name).trim(),
                photo_id: user.profile_photo_id,
                is_on_app: is_on_app,
            };
        }));

        return NextResponse.json(contactResponse);
    } catch (error) {
        console.error('Error processing contacts:', error);
        return MobileErrors.internalServerError();
    }
}
