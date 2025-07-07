'use client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { VentlyLogo } from '@/components/vently-logo';
import Link from 'next/link';
import { useState } from 'react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { Input } from '@/components/ui/input';
import { SendVerificationCode, VerifyCode } from '../_actions/auth';
import { useRouter, useSearchParams } from 'next/navigation';

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  const [showVerification, setShowVerification] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [code, setCode] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [invalidCode, setInvalidCode] = useState(false);
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect');

  const router = useRouter();

  const handleSendCode = async (phone: string) => {
    try {
      setIsPending(true);
      const response = await SendVerificationCode(phone);

      if (!response.success) {
        throw new Error('Failed to send verification code');
      }
      setShowVerification(true);
    } catch (error) {
      console.error('Error sending verification code:', error);
    } finally {
      setIsPending(false);
    }
  };

  const handleVerifyCode = async (phone: string, code: string) => {
    try {
      setIsPending(true);
      setInvalidCode(false);
      const response = await VerifyCode(phone, code);

      if (!response.success) {
        throw new Error('Failed to verify code');
      }
      router.push(redirectPath || '/events');
    } catch (error) {
      console.error('Error sending verification code:', error);
      setInvalidCode(true);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <div className='flex flex-col gap-6'>
        <div className='flex flex-col items-center gap-2'>
          <a href='#' className='flex flex-col items-center gap-2 font-medium'>
            <div className='flex size-8 items-center justify-center rounded-md'>
              <VentlyLogo />
            </div>
            <span className='sr-only'>Vently</span>
          </a>
          <h1 className='text-xl font-bold'>Host login</h1>
        </div>

        {!showVerification ? (
          <div id='step1'>
            <form className='flex flex-col gap-6'>
              <Input
                name='phoneNumber'
                type='tel'
                placeholder='555-555-5555'
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <Button
                type='button'
                className='w-full'
                disabled={isPending}
                onClick={() => handleSendCode(phoneNumber)}>
                {isPending ? 'Sending...' : 'Login'}
              </Button>
            </form>
          </div>
        ) : (
          <div id='step2'>
            <form id='cf' className='flex flex-col gap-6'>
              <InputOTP
                maxLength={5}
                containerClassName='group flex items-center has-[:disabled]:opacity-30 w-full'
                onComplete={(value) => {
                  setCode(value);
                  if (value.length === 5) {
                    handleVerifyCode(phoneNumber, value);
                  }
                }}>
                <InputOTPGroup className='w-full justify-between'>
                  <InputOTPSlot className='flex-1' index={0} />
                  <InputOTPSlot className='flex-1' index={1} />
                  <InputOTPSlot className='flex-1' index={2} />
                  <InputOTPSlot className='flex-1' index={3} />
                  <InputOTPSlot className='flex-1' index={4} />
                </InputOTPGroup>
              </InputOTP>

              <Button
                type='submit'
                className='w-full'
                disabled={isPending}
                onClick={() => handleVerifyCode(phoneNumber, code)}>
                {isPending ? 'Verifying...' : 'Verify'}
              </Button>

              {invalidCode && (
                <p className='text-sm text-red-500'>
                  Incorrect verification code
                </p>
              )}
            </form>
          </div>
        )}
      </div>

      <div className='text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4'>
        By clicking login, you agree to our{' '}
        <Link href='/terms'>Terms of Service</Link> and{' '}
        <Link href='/privacy'>Privacy Policy</Link>.
      </div>
    </div>
  );
}
