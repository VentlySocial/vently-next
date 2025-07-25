'use client';

import { PhoneInput } from '@/components/phone-input';
import React, { useState } from 'react';
import { SendVerificationCode } from '@/app/(auth)/login/_actions/auth';
import { VentlyButton } from '@/components/vently-button';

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

  async function handleContinue() {
    if (!validatePhone(phoneNumber)) {
      setError('Invalid phone number');
      return;
    }
    setError(null);
    setLoading(true);
    const response = await SendVerificationCode(phoneNumber);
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
      <p className='text-sm text-muted-foreground text-center'>Don&apos;t worry - we will never send you messages without your permission.</p>
      {error && <p className='text-red-500'>{error}</p>}
      <VentlyButton
        type='button'
        className='w-[75%] mt-4 mx-auto'
        onClick={handleContinue}
        disabled={loading}>
        Send Code
      </VentlyButton>
    </div>
  );
}
