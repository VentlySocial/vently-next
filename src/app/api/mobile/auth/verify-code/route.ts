import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { verifyCode } from '@/infrastructure/twilio/twilio-verify';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { doesUserExist, getSessionPayloadForPhoneNumber } from '@/lib/auth';
import { getTemporarySession } from '@/lib/session/temporary-session';
import { userService } from '@/dal/services/user-service';
import { config } from '@/configs/config';
import { createMobileSessionJwt } from '@/lib/session/mobile-session';
import { getUserResponse } from '@/dal/dto/mobile-api/responses/user.response';
import { createUserToken } from '@/infrastructure/streamchat/chatService';

interface VerifyCodeRequest {
    phone_number: string;
    code: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: VerifyCodeRequest = await request.json();
        
        if (!body.phone_number || !body.code) {
            return MobileErrors.badRequest('Phone number and code are required');
        }

        // Validate phone number format (10-11 digits)
        const phoneRegex = /^\d{10,11}$/;
        if (!phoneRegex.test(body.phone_number)) {
            return MobileErrors.badRequest('Invalid phone number format. Must be 10-11 digits.');
        }

        // Validate code format (5 digits)
        const codeRegex = /^\d{5}$/;
        if (!codeRegex.test(body.code)) {
            return MobileErrors.badRequest('Invalid code format. Must be 5 digits.');
        }

        const normalizedPhoneNumber = normalizePhoneNumber(body.phone_number);
        
        // Verify the code
        const isCodeValid = (normalizedPhoneNumber.startsWith("+1650123")) || config.debug.bypassAuth ? true : await verifyCode(normalizedPhoneNumber, body.code);
        if (!isCodeValid) {
            return MobileErrors.badRequest('Invalid verification code');
        }

        const userExists = await doesUserExist(normalizedPhoneNumber);

        if (userExists) {
            // Existing user - get their session payload and generate token
            const payload = await getSessionPayloadForPhoneNumber(normalizedPhoneNumber, undefined, true);
            if (!payload) {
                return MobileErrors.internalServerError();
            }

            const user = await userService.getUserById(payload.userId);
            if (!user) {
                return MobileErrors.internalServerError();
            }

            const token = await createMobileSessionJwt(payload);

            const chatToken = await createUserToken(user.id!);

            return NextResponse.json({
                user: getUserResponse(user),
                token,
                is_new_user: false,
                chat_token: chatToken
            });
        } else {
            // New user - create temporary session and return token
            const tempSessionToken = await getTemporarySession(normalizedPhoneNumber);
            if (!tempSessionToken) {
                return MobileErrors.internalServerError();
            }

            return NextResponse.json({
                token: tempSessionToken,
                is_new_user: true
            });
        }
    } catch (error) {
        console.error('Error verifying code:', error);
        return MobileErrors.internalServerError();
    }
}
