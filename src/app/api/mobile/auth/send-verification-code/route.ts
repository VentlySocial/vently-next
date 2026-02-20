import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { sendVerificationCode } from '@/infrastructure/twilio/twilio-verify';
import { config } from '@/configs/config';
import { normalizePhoneNumber } from '@/lib/phoneNumber';
import { logger, redactPhone } from '@/lib/logger';

interface SendVerificationCodeRequest {
    phone_number: string;
    method: 'sms' | 'call';
}

export async function POST(request: NextRequest) {
    try {
        const body: SendVerificationCodeRequest = await request.json();
        
        if (!body.phone_number) {
            logger.auth.warn('Mobile send-verification-code: missing phone', { action: 'send-verification-code' });
            return MobileErrors.badRequest('Phone number is required');
        }

        // Validate phone number format (10-11 digits)
        const phoneRegex = /^\d{10,11}$/;
        if (!phoneRegex.test(body.phone_number)) {
            return MobileErrors.badRequest('Invalid phone number format. Must be 10-11 digits.');
        }

        if (config.debug.bypassAuth) {
            logger.auth.debug('Mobile send-verification-code: bypassed', { action: 'send-verification-code' }, { phoneRedacted: redactPhone(body.phone_number) });
            return NextResponse.json({
                message: 'Verification code sent successfully'
            });
        }

        const normalizedPhoneNumber = normalizePhoneNumber(body.phone_number);

        if (normalizedPhoneNumber.startsWith("+1650123")) {
            return NextResponse.json({
                message: 'Verification code sent successfully'
            });
        }

        const response = await sendVerificationCode(body.phone_number as string, body.method === 'call');
        if (response) {
            logger.auth.info('Mobile verification code sent', { action: 'send-verification-code' }, {
                phoneRedacted: redactPhone(body.phone_number),
                method: body.method,
            });
            return NextResponse.json({
                message: 'Verification code sent successfully'
            });
        } else {
            logger.auth.warn('Mobile send-verification-code: Twilio returned failure', { action: 'send-verification-code' }, { phoneRedacted: redactPhone(body.phone_number) });
            return MobileErrors.badRequest('Failed to send verification code');
        }
    } catch (error) {
        logger.auth.error('Mobile send-verification-code: unexpected error', { action: 'send-verification-code' }, {
            error: error instanceof Error ? error.message : String(error),
        });
        return MobileErrors.internalServerError();
    }
}
