import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { AddContactRequest } from '@/dal/dto/mobile-api/requests/contact.request';
import { userService } from '@/dal/services/user-service';
import { isPhoneNumberValid, normalizePhoneNumber } from '@/lib/phoneNumber';
import { MobileGroupMemberRole } from '@/dal/dto/mobile-common.dto';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as AddContactRequest[];

        const contactResponse = await Promise.all(body.filter(contact => contact.phone_number && contact.phone_number !== '').map(async (contact) => {

            try {
                if (isPhoneNumberValid(contact.phone_number)) {


                    
                    let user = await userService.getUserByPhoneNumber(normalizePhoneNumber(contact.phone_number));

                    if (!user) {
                        user = await userService.createUserFromContactListEntry(contact);

                        

                        return {
                            user_id: user.id,
                            role: MobileGroupMemberRole.MEMBER,
                            joined_at: new Date(),
                            last_active: new Date(),
                            name: (user.first_name + ' ' + user.last_name).trim(),
                            photo_id: user.profile_photo_id ?? ""
                        };
                    } else {
                        return {
                            user_id: user.id,
                            role: MobileGroupMemberRole.MEMBER,
                            joined_at: new Date(),
                            last_active: new Date(),
                            name: (user.first_name + ' ' + user.last_name).trim(),
                            photo_id: user.profile_photo_id ?? ""
                        };
                    }


                }
            }
            catch (error) {
                logger.api.error('Error processing contact', { action: 'mobile-contacts-add' }, {
                    error: error instanceof Error ? error.message : String(error),
                });
                return null;
            }
            return null
        }));

        return NextResponse.json(contactResponse.filter(contact => contact !== null));
    } catch (error) {
        logger.api.error('Error processing contacts', { action: 'mobile-contacts-add' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
