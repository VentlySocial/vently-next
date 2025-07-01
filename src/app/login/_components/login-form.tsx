'use client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { VentlyLogo } from '@/components/vently-logo';
import { useActionState } from 'react';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import Link from 'next/link';
import { VerifyCode } from '../_actions/auth';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '@/components/forms/form-input';
import { FormField } from '@/components/forms/form-field';

// Validation schemas
const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number'),
});

const codeSchema = z.object({
  code: z
    .string()
    .min(6, 'Verification code must be 6 digits')
    .max(6, 'Verification code must be 6 digits'),
});

type PhoneFormData = z.infer<typeof phoneSchema>;
type CodeFormData = z.infer<typeof codeSchema>;

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  const [showVerification, setShowVerification] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [state, action, pending] = useActionState(VerifyCode, undefined);

  // Phone form
  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phoneNumber: '',
    },
  });

  // Code form
  const codeForm = useForm<CodeFormData>({
    resolver: zodResolver(codeSchema),
    defaultValues: {
      code: '',
    },
  });

  const handleSendCode = async (data: PhoneFormData) => {
    try {
      const response = await fetch('/api/auth/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber: data.phoneNumber }),
      });

      if (!response.ok) {
        throw new Error('Failed to send verification code');
      }
      setPhoneNumber(data.phoneNumber);
      setShowVerification(true);
    } catch (error) {
      console.error('Error sending verification code:', error);
    }
  };

  const handleVerifyCode = async (data: CodeFormData) => {
    const formData = new FormData();
    formData.append('phoneNumber', phoneNumber);
    formData.append('code', data.code);
    action(formData);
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
            <FormProvider {...phoneForm}>
              <form onSubmit={phoneForm.handleSubmit(handleSendCode)} className='flex flex-col gap-6'>
                <FormInput
                  name="phoneNumber"
                  label="Phone number"
                  type="tel"
                  placeholder="555-555-5555"
                  required
                />
                <Button type="submit" className='w-full' disabled={phoneForm.formState.isSubmitting}>
                  {phoneForm.formState.isSubmitting ? 'Sending...' : 'Login'}
                </Button>
              </form>
            </FormProvider>
          </div>
        ) : (
          <div id='step2'>
            <FormProvider {...codeForm}>
              <form onSubmit={codeForm.handleSubmit(handleVerifyCode)} className='flex flex-col gap-6'>
                <input type="hidden" name="phoneNumber" value={phoneNumber} />
                
                <FormField 
                  label="Verification Code" 
                  required
                  error={codeForm.formState.errors.code?.message}
                >
                  <InputOTP 
                    maxLength={6} 
                    containerClassName="group flex items-center has-[:disabled]:opacity-30 w-full"
                    onComplete={(value) => {
                      codeForm.setValue('code', value);
                      if (value.length === 6) {
                        codeForm.handleSubmit(handleVerifyCode)();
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
                </FormField>
                
                <Button 
                  type="submit" 
                  className='w-full' 
                  disabled={pending || codeForm.formState.isSubmitting}
                >
                  {pending || codeForm.formState.isSubmitting ? 'Verifying...' : 'Verify'}
                </Button>
                
                {state?.success === false && (
                  <p className="text-sm text-red-500">Incorrect verification code</p>
                )}
              </form>
            </FormProvider>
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
