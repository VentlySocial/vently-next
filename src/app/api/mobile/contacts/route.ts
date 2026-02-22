import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { ContactRequest } from '@/dal/dto/mobile-api/requests/contact.request';
import { userService } from '@/dal/services/user-service';
import { isPhoneNumberValid, normalizePhoneNumber } from '@/lib/phoneNumber';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as ContactRequest[];

        const contactResponse = await Promise.all(body.filter(contact => contact.phone_number && contact.phone_number !== '').map(async (contact) => {

            try {
                if (isPhoneNumberValid(contact.phone_number)) {


                    
                    let is_on_app = true
                    const user = await userService.getUserByPhoneNumber(normalizePhoneNumber(contact.phone_number));

                    if (!user) {
                        return {
                            phone_number: contact.phone_number,
                            user_id: "",
                            name: (contact.first_name + ' ' + (contact.last_name ?? "")).trim(),
                            photo_id: "",
                            is_on_app: false,
                        };
                    } else {
                        is_on_app = user.has_logged_in
                        return {
                            phone_number: contact.phone_number,
                            user_id: user.id,
                            name: (user.first_name + ' ' + user.last_name).trim(),
                            photo_id: user.profile_photo_id,
                            is_on_app: is_on_app,
                        };
                    }


                }
            }
            catch (error) {
                logger.api.error('Error processing contact', { action: 'mobile-contacts-sync' }, {
                    error: error instanceof Error ? error.message : String(error),
                });
                return null;
            }
            return null
        }));

        return NextResponse.json(contactResponse.filter(contact => contact !== null));
    } catch (error) {
        logger.api.error('Error processing contacts', { action: 'mobile-contacts-sync' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
