'use client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { VentlyLogo } from '@/components/vently-logo';
import { Label } from '@/components/ui/label';
import { useActionState } from 'react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import Link from 'next/link';
import { VerifyCode } from '../_actions/auth';

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  const [showVerification, setShowVerification] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [state, action, pending] = useActionState(VerifyCode, undefined);

  const handleSendCode = async () => {
    try {
      const response = await fetch('/api/auth/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber }),
      });

      if (!response.ok) {
        throw new Error('Failed to send verification code');
      }
      setShowVerification(true);
    } catch (error) {
      console.error('Error sending verification code:', error);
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
          <h1 className='text-xl font-bold'>Welcome to Vently</h1>
        </div>
        {!showVerification ? (
          <div id='step1'>
            <div className='flex flex-col gap-6'>
              <div className='grid gap-3'>
                <Label htmlFor='phone'>Phone number</Label>
                <Input
                  id='phone'
                  type='tel'
                  placeholder='555-555-5555'
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
                {state?.errors?.phoneNumber && <p>{state.errors.phoneNumber}</p>}
              </div>
              <Button className='w-full' onClick={handleSendCode}>
                Login
              </Button>
            </div>
          </div>
        ) : (
          <div id='step2'>
            <form action={action}>
              <input type="hidden" name="phoneNumber" value={phoneNumber} />
              <div className='flex flex-col gap-6'>
                <div className='grid gap-3'>
                  <Label htmlFor='code'>Verification Code</Label>
                  <InputOTP 
                    name="code"
                    maxLength={6} 
                    containerClassName="group flex items-center has-[:disabled]:opacity-30 w-full"
                    onComplete={(value) => {
                      if (value.length === 6) {
                        const form = document.querySelector('form');
                        form?.requestSubmit();
                      }
                    }}
                  >
                    <InputOTPGroup className="w-full justify-between">
                      <InputOTPSlot className='flex-1' index={0} />
                      <InputOTPSlot className='flex-1' index={1} />
                      <InputOTPSlot className='flex-1' index={2} />
                      <InputOTPSlot className='flex-1' index={3} />
                      <InputOTPSlot className='flex-1' index={4} />
                      <InputOTPSlot className='flex-1' index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button disabled={pending} type='submit' className='w-full'>
                  Verify
                </Button>
                {state?.success === false && <p>Incorrect verification code</p>}
              </div>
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
