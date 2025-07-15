"use client"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import React, { useState } from 'react';
import { VerifyCode } from '@/app/(auth)/login/_actions/auth';
import { VentlyButton } from '@/components/vently-button';

interface LoginStepCodeProps {
  phoneNumber: string;
  goToNextStep: () => void;
  setTemporarySession: (val: string) => void;
  redirectToDestination: () => void;
}

export function LoginStepCode({
  phoneNumber,
  goToNextStep,
  setTemporarySession,
  redirectToDestination,
}: LoginStepCodeProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');

  function validateCode(val: string) {
    return /^\d{5}$/.test(val);
  }

  async function handleContinue(val?: string) {
    const value = val || code;
    if (!validateCode(value)) {
      setError('Invalid code');
      return;
    }
    setError(null);
    setLoading(true);
    const response = await VerifyCode(phoneNumber, value);
    console.log(response);
    setLoading(false);
    if (!response.success) {
      setError('Failed to verify code');
      return;
    }
    if (response.isNewUser) {
      if (response.temporarySessionPayload) {
        setTemporarySession(response.temporarySessionPayload);
      }
      goToNextStep();
    } else {
      redirectToDestination();
    }
  }

  return (
    <div className='space-y-4'>
      <InputOTP
        maxLength={5}
        containerClassName='group flex items-center has-[:disabled]:opacity-30 w-full'
        onChange={(e) => {
          setCode(e);
        }}
        value={code}
        onComplete={(e) => {
          handleContinue(e);
        }}>
        <InputOTPGroup className='w-full justify-between gap-8 ml-12 mr-12'>
          {[0, 1, 2, 3, 4].map((idx) => (
            <InputOTPSlot
              key={idx}
              className='flex-1 h-10 text-xl text-white border-1 border-white/50'
              index={idx}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {error && <p className='text-red-500'>{error}</p>}
      <VentlyButton
        type='button'
        className='w-[75%] mt-12 mx-auto'
        onClick={() => handleContinue()}
        disabled={loading || code.length !== 5}>
        Verify Code
      </VentlyButton>
    </div>
  );
}
