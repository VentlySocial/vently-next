'use client';

import * as React from 'react';

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import { EventDTO, TicketTier } from '@/dal/dto/event.dto';
import { useSession } from '@/components/session-provider';
import { PhoneInput } from '@/components/phone-input';
import {
  SendVerificationCode,
  VerifyCode,
} from '@/app/(auth)/login/_actions/auth';
import { PrimaryColorButton } from '@/components/primary-color-button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { VentlyImage } from '@/components/vently-image';
import { FormField } from '@/components/forms/form-field';
import { checkout } from '../_actions/checkout';
import { useRouter } from 'next/navigation';

export interface TicketCheckoutItem {
  ticket_tier: TicketTier;
  quantity: number;
}

export interface TicketCheckoutState {
  items: TicketCheckoutItem[];
}

export default function CheckoutSheet({
  ev,
  state,
  open,
  onOpenChange,
}: {
  ev: EventDTO;
  state: TicketCheckoutState;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [phoneVerificationStep, setPhoneVerificationStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const session = useSession();
  const [allowCheckout, setAllowCheckout] = useState(false);
  const router = useRouter();

  const handleSubmitCode = (code: string) => {
    setPending(true);
    VerifyCode(phone, code).then((response) => {
      if (response.success) {
        setAllowCheckout(true);
        setPhoneVerificationStep(2);
        setPending(false);
        setError('');
      } else {
        setAllowCheckout(false);
        setError('Invalid code');
        setPending(false);
      }
    });
  };

  const onCheckout = async () => {
    const result = await checkout(ev.id!, state.items)
    if (result.success) {
      onOpenChange(false)
      router.push(`/tickets`)
    } else {
      setError(result.message)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className='flex flex-col p-4'
        style={{
          background: `linear-gradient(180deg, ${ev.primary_color} 0%, #18181b 40%)`,
        }}>
        <SheetHeader className='p-0'>
          <div className='flex justify-between items-center'>
            <SheetTitle className='text-xl font-semibold text-foreground items-center text-center flex w-full'>
              <div className='flex-1 text-center'>Checkout</div>
            </SheetTitle>
          </div>
        </SheetHeader>

        <div className='flex-1 overflow-y-auto px-1 pt-1'>
          <div className='flex flex-col gap-8'>
            <Card className='rounded-xl border bg-transparent pt-0 pb-0' style={{ backgroundColor: ev.primary_color }}>
              <CardContent className='p-4'>
                <div className='flex flex-row items-center gap-4'>
                  <div className='w-full lg:w-22 flex-shrink-0 rounded-xl'>
                    <VentlyImage
                      id={ev.flyer_image_id ?? ''}
                      alt='Event poster'
                      className='w-full h-auto rounded-2xl '
                    />
                  </div>
                  <div className='flex flex-col justify-between gap-3 flex-1'>
                    <p className='text-sm font-semibold text-white leading-tight'>
                      {ev.name}
                    </p>
                    <div className='flex flex-wrap gap-x-2'>
                      {state.items.map((item) => (
                        <div
                          className='text-xs text-gray-100 border-1 border-gray-300 rounded-md p-1'
                          key={item.ticket_tier.id}>
                          {item.quantity}× {item.ticket_tier.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className='grid w-full max-w-sm items-center gap-2'>
              {!session && phoneVerificationStep === 0 && (
                <div className='flex flex-col gap-4'>
                  <Label
                    htmlFor='phone'
                    className='text-sm font-medium text-foreground'>
                    Phone
                  </Label>
                  <div className='flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm'>
                    <FormField
                      error={error}
                      label={'Phone number'}
                      className={'vently-input'}>
                      <PhoneInput
                        value={phone}
                        onChange={(value) => setPhone(value)}
                      />
                    </FormField>
                    <PrimaryColorButton
                      onClick={() => {
                        setPending(true);
                        SendVerificationCode(phone).then(() => {
                          setPhoneVerificationStep(1);
                          setPending(false);
                        });
                      }}
                      className='text-sm font-medium text-muted-foreground'
                      disabled={pending}
                      primaryColor={ev.primary_color ?? '#000000'}>
                      VERIFY
                    </PrimaryColorButton>
                  </div>
                </div>
              )}
              {phoneVerificationStep === 1 && (
                <div className='flex flex-col gap-4'>
                  <Label
                    htmlFor='phone'
                    className='text-sm font-medium text-foreground'>
                    Verification Code
                  </Label>
                  <div className='flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm'>
                    <InputOTP
                      maxLength={5}
                      containerClassName='group flex items-center has-[:disabled]:opacity-30 w-full'
                      onChange={(e) => {
                        setCode(e);
                      }}
                      value={code}
                      onComplete={(e) => {
                        handleSubmitCode(e);
                      }}>
                      <InputOTPGroup className='w-full justify-between gap-8 mx-auto'>
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <InputOTPSlot
                            key={idx}
                            className='flex-1 h-10 text-xl text-white border-1 border-white/50'
                            index={idx}
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                    <div className='text-red-500'>{error}</div>
                    <PrimaryColorButton
                      onClick={() => {
                        setPending(true);
                        handleSubmitCode(code);
                      }}
                      className='text-sm font-medium text-muted-foreground'
                      disabled={pending}
                      primaryColor={ev.primary_color ?? '#000000'}>
                      VERIFY
                    </PrimaryColorButton>
                  </div>
                </div>
              )}
              {phoneVerificationStep === 2 && (
                <div className='text-red-500'>{error}</div>
              )}
            </div>
          </div>
        </div>

        <SheetFooter className='p-6'>
          <PrimaryColorButton
            disabled={!session && !allowCheckout}
            className='w-full h-11'
            primaryColor={ev.primary_color ?? '#000000'}
            onClick={onCheckout}>
            Get Tickets
          </PrimaryColorButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
