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
      {/* Header */}
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-col items-center gap-2">
          <div className="size-8 flex items-center justify-center">
            <VentlyLogo />
          </div>
          <span className="sr-only">Vently</span>
        </div>
        <h1 className="text-xl font-bold text-foreground">Welcome to Vently</h1>
      </div>

      {/* Form Content */}
      <div className="space-y-6">
        {!showVerification ? (
          // Phone Number Step
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium">
                Phone number
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="555-555-5555"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full"
                required
              />
              {state?.errors?.phoneNumber && (
                <p className="text-sm text-destructive">
                  {state.errors.phoneNumber}
                </p>
              )}
            </div>
            <Button onClick={handleSendCode} className="w-full">
              Login
            </Button>
          </div>
        ) : (
          // Verification Code Step
          <form action={action} className="space-y-4">
            <input type="hidden" name="phoneNumber" value={phoneNumber} />
            
            <div className="space-y-2">
              <Label htmlFor="code" className="text-sm font-medium">
                Verification Code
              </Label>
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
                  <InputOTPSlot className="flex-1" index={0} />
                  <InputOTPSlot className="flex-1" index={1} />
                  <InputOTPSlot className="flex-1" index={2} />
                  <InputOTPSlot className="flex-1" index={3} />
                  <InputOTPSlot className="flex-1" index={4} />
                  <InputOTPSlot className="flex-1" index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            
            <Button disabled={pending} type="submit" className="w-full">
              Verify
            </Button>
            
            {state?.success === false && (
              <p className="text-sm text-destructive">
                Incorrect verification code
              </p>
            )}
          </form>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-muted-foreground text-balance">
        By clicking login, you agree to our{' '}
        <Link 
          href="/terms" 
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link 
          href="/privacy"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Privacy Policy
        </Link>
        .
      </div>
    </div>
  );
}
