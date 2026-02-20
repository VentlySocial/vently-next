import { NextRequest, NextResponse } from "next/server";
import { MobileErrors } from "@/lib/mobile-errors";
import { getTemporarySessionFromMobileApiRequest } from "@/lib/session/mobile-session";
import { UpdateProfileRequest } from "@/dal/dto/mobile-api/requests/update-profile.request";
import { userService } from "@/dal/services/user-service";
import { UserStatus } from "@/dal/dto/user.dto";
import { createMobileSessionJwt } from "@/lib/session/mobile-session";
import { getSessionPayloadForPhoneNumber } from "@/lib/auth";
import { normalizePhoneNumber } from "@/lib/phoneNumber";
import { getUserResponse } from "@/dal/dto/mobile-api/responses/user.response";
import { createUserToken } from "@/infrastructure/streamchat/chatService";
import { logger, redactPhone } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const phone_number = await getTemporarySessionFromMobileApiRequest(request);
        if (!phone_number) {
            logger.auth.warn('Mobile profile: unauthorized (no valid temp session)', { action: 'profile' });
            return MobileErrors.unauthorized();
        }

        const body: UpdateProfileRequest = await request.json();
        
        if (!body.name || !body.profile_visibility) {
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

        const createdUser = await userService.createUser({
            phone_number: normalizePhoneNumber(phone_number.phoneNumber),
            first_name: firstName,
            last_name: lastName,
            profile_photo_id: body.profile_photo_id,
            profile_visibility: body.profile_visibility,
            status: UserStatus.ACTIVE,
            instagram: body.instagram,
            has_logged_in: true,
            date_created: new Date(),
            notify_of_nearby_plans: body.notify_of_nearby_plans ?? true
        });

        if (!createdUser) {
            logger.auth.error('Mobile profile: createUser returned null', { action: 'profile' }, { phoneRedacted: redactPhone(phone_number.phoneNumber) });
            return MobileErrors.internalServerError();
        }

        const payload = await getSessionPayloadForPhoneNumber(phone_number.phoneNumber, undefined, true)
        if (!payload) {
            logger.auth.error('Mobile profile: no session payload after create', { action: 'profile' }, { userId: createdUser.id });
            return MobileErrors.internalServerError();
        }
        const token = await createMobileSessionJwt(payload);

        const chatToken = await createUserToken(createdUser.id!);

        logger.auth.info('Mobile profile created', { action: 'profile' }, { userId: createdUser.id, phoneRedacted: redactPhone(phone_number.phoneNumber) });

        return NextResponse.json({
            user: getUserResponse(createdUser),
            token: token,
            chat_token: chatToken
        });
    } catch (error) {
        logger.auth.error('Mobile profile: unexpected error', { action: 'profile' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
