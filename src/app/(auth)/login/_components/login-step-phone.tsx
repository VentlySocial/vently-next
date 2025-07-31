'use client';

import { PhoneInput } from '@/components/phone-input';
import React, { useState } from 'react';
import { SendVerificationCode } from '@/app/(auth)/login/_actions/auth';
import { VentlyButton } from '@/components/vently-button';
import Link from 'next/link';

interface LoginStepPhoneProps {
  goToNextStep: () => void;
  setPhoneNumber: (val: string) => void;
  phoneNumber: string;
}

export function LoginStepPhone({
  goToNextStep,
  setPhoneNumber,
  phoneNumber,
}: LoginStepPhoneProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validatePhone(phone: string) {
    return /^\+?\d{10,}$/.test(phone.replace(/\D/g, ''));
  }

  function sendUsingPhoneCall() {
    if (validatePhone(phoneNumber)) {
      handleContinue(true);
    } else {
      setError('Please enter a valid phone number.');
    }
  }

  async function handleContinue(byCalling = false) {
    if (!validatePhone(phoneNumber)) {
      setError('Invalid phone number');
      return;
    }
    setError(null);
    setLoading(true);
    const response = await SendVerificationCode(phoneNumber, byCalling);
    setLoading(false);
    if (!response.success) {
      setError('Failed to send verification code');
      return;
    }
    goToNextStep();
  }

  return (
    <div className='space-y-4'>
      <div className='max-w-[300px] mx-auto'>
        <PhoneInput
          name='phoneNumber'
          type='tel'
          defaultCountry='US'
          required
          value={phoneNumber}
          onChange={setPhoneNumber}
        />
      </div>
      <p className='text-sm text-muted-foreground text-center'>
        Vently will send you a one-time SMS to your mobile phone to verify your
        phone number. 1 msg/attempt. Msg and data rates may apply. Full
        <Link
          target='_blank'
          className='text-blue-500 underline'
          href='/sms-terms'>
          terms
        </Link>{' '}
        and{' '}
        <Link
          target='_blank'
          className='text-blue-500 underline'
          href='/privacy'>
          privacy policy
        </Link>
        .
      </p>
      <p className='text-sm text-muted-foreground text-center'>
        You can also receive a verification code via{' '}
        <a
          onClick={sendUsingPhoneCall}
          className='text-blue-500 underline'
          href='#'>
          phone call
        </a>
        .
      </p>
      {error && <p className='text-red-500'>{error}</p>}
      <VentlyButton
        type='button'
        className='w-[75%] mt-4 mx-auto'
        onClick={() => handleContinue(false)}
        disabled={loading}>
        Send Code
      </VentlyButton>
    </div>
  );
}
