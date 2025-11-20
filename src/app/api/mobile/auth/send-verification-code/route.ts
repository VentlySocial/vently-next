import { NextRequest, NextResponse } from 'next/server';
import { MobileErrors } from '@/lib/mobile-errors';
import { sendVerificationCode } from '@/infrastructure/twilio/twilio-verify';
import { config } from '@/configs/config';
import { normalizePhoneNumber } from '@/lib/phoneNumber';

interface SendVerificationCodeRequest {
    phone_number: string;
    method: 'sms' | 'call';
}

export async function POST(request: NextRequest) {
    try {
        const body: SendVerificationCodeRequest = await request.json();
        
        if (!body.phone_number) {
            return MobileErrors.badRequest('Phone number is required');
        }

        // Validate phone number format (10-11 digits)
        const phoneRegex = /^\d{10,11}$/;
        if (!phoneRegex.test(body.phone_number)) {
            return MobileErrors.badRequest('Invalid phone number format. Must be 10-11 digits.');
        }

        if (config.debug.bypassAuth) {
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
            return NextResponse.json({
                message: 'Verification code sent successfully'
            });
        } else {
            return MobileErrors.badRequest('Failed to send verification code');
        }
    } catch (error) {
        console.error('Error sending verification code:', error);
        return MobileErrors.internalServerError();
    }
}
