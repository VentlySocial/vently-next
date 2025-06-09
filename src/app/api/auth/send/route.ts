import { NextResponse } from 'next/server';
import { sendVerificationCode } from '@/infrastructure/twilio/twilio-verify';
import { config } from '@/configs/config';

export async function POST(request: Request) {
  try {
    const { phoneNumber } = await request.json();

    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    let success = true;
    if (!config.debug.bypassAuth) {
        success = await sendVerificationCode(phoneNumber);
    }

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to send verification code' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in send verification endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 