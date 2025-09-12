'use client';

import * as React from 'react';

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Card, CardContent } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { EventDTO } from '@/dal/dto/event.dto';
import { useSession } from '@/components/session-provider';
import { PrimaryColorButton } from '@/components/primary-color-button';
import { VentlyImage } from '@/components/vently-image';
import { checkout } from '../_actions/checkout';
import { useRouter } from 'next/navigation';
import { LoginStepPhone } from '@/app/(auth)/login/_components/login-step-phone';
import { LoginStepCode } from '@/app/(auth)/login/_components/login-step-code';
import { LoginStepUserInfo } from '@/app/(auth)/login/_components/login-step-user-info';
import { GatherAttendeeDetails } from './gather-atttendee-details';
import { StripePaymentForm } from './stripe-payment-form';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';
import { useCallback } from 'react';
// no-op
import { CheckoutCompleteDialog } from './checkout-complete-dialog';


export interface TicketCheckoutState {
  items: TicketCheckoutItem[];
}

export default function CheckoutSheet({
  ev,
  state,
  open,
  onOpenChange,
  publishableKey,
}: {
  ev: EventDTO;
  state: TicketCheckoutState;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  publishableKey: string;
  }) {
  const [isPending, setIsPending] = useState(false);
  const [phone, setPhone] = useState('');
  const [temporarySession, setTemporarySession] = useState<string | null>();
  const [phoneVerificationStep, setPhoneVerificationStep] = useState(0);
  const [error, setError] = useState('');
  const { session } = useSession();
  const [allowCheckout, setAllowCheckout] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [checkoutCompleteOpen, setCheckoutCompleteOpen] = useState(false);

  useEffect(() => {
    setIsPaid(state.items.some(item => item.ticket_tier.price && item.ticket_tier.price > 0 && item.quantity && item.quantity > 0));
  }, [state]);

  const router = useRouter();
  let hasTemporarySession = false;

const onPaidCheckoutSuccess = (isNewAttendee: boolean) => {
  if (isNewAttendee) {
    setPhoneVerificationStep(5);
  } else {
    setCheckoutCompleteOpen(true);
  }
}

const onCheckoutCompleteDialogOpenChange = (open: boolean) => {
  setCheckoutCompleteOpen(open);
  if (!open) {
    onOpenChange(false);
  }
}

  const onCheckout = useCallback(async () => {
    setIsPending(true);
    const result = await checkout(ev.id!, state.items);
    if (result.success) {
      if (result.isNewAttendee) {
        setIsPending(false);
        setPhoneVerificationStep(5);
      } else {
        setIsPending(false);
        setCheckoutCompleteOpen(true);
      }
    } else {
      setIsPending(false);
      setError(result.message);
    }
  }, [ev.id, state.items]);

  useEffect(() => {
    if (temporarySession) {
      setPhoneVerificationStep(4);
    }
  }, [temporarySession]);

  useEffect(() => {
    if (phoneVerificationStep === 3) setAllowCheckout(true);
  }, [phoneVerificationStep]);

  useEffect(()=> {
    if (session && phoneVerificationStep === 0 && !isPaid && open) {
      onCheckout()
    }
  }, [session, phoneVerificationStep, isPaid, onCheckout, open])


  return (
    <>
    <Sheet open={open && !checkoutCompleteOpen} onOpenChange={onOpenChange}>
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
            <Card
              className='rounded-xl pt-0 pb-0 border-none'
              style={{ backgroundColor: ev.primary_color }}>
              <CardContent className='p-4'>
                <div className='w-full lg:w-22 flex-shrink-0 rounded-xl block md:hidden mb-6 overflow-y-auto'>
                  <VentlyImage
                    id={ev.flyer_image_id ?? ''}
                    alt='Event poster'
                    className='w-full h-auto rounded-2xl '
                  />
                </div>
                <div className='flex flex-row items-center gap-4'>
                  <div className='w-full lg:w-22 flex-shrink-0 rounded-xl hidden md:block'>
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
                    <div className='flex flex-wrap gap-1'>
                      {state.items.filter(item => item.quantity > 0).map((item) => (
                        <div
                          className='text-xs text-gray-100 border-1 border-gray-300 rounded-md p-0.5 bg-white/10'
                          key={item.ticket_tier.id}>
                          {item.quantity}× {item.ticket_tier.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className='w-full items-center gap-2 bg-white/5 rounded-xl p-4'>
              {!session && phoneVerificationStep === 0 && (
                <div className='flex flex-col gap-10'>
                  <div className='text-white text-center'>
                    <p className='text-sm text-white text-center'>
                      Please enter your phone number below before continuing.
                    </p>
                  </div>{' '}
                  <LoginStepPhone
                    phoneNumber={phone}
                    setPhoneNumber={setPhone}
                    goToNextStep={() => {
                      setPhoneVerificationStep(1);
                    }}
                  />
                </div>
              )}
              {phoneVerificationStep === 1 && (
                <div className='flex flex-col gap-10'>
                  <div className='text-white text-center'>
                    <p className='text-sm text-white text-center'>
                      Please enter the code sent to your phone number below
                      before continuing.
                    </p>
                  </div>
                  <LoginStepCode
                    phoneNumber={phone}
                    goToNextStep={() => {
                      if (!temporarySession && !isPaid) {
                        onCheckout();
                      } else {
                        setPhoneVerificationStep(3);
                        setAllowCheckout(true);
                      }
                    }}
                    setTemporarySession={(val) => {
                      hasTemporarySession = true;
                      setTemporarySession(val);
                      setPhoneVerificationStep(4);
                    }}
                    redirectToDestination={() => {
                      if (!hasTemporarySession) {
                        if (!temporarySession && !isPaid) {
                          onCheckout();
                        } else {
                        setPhoneVerificationStep(3);
                        setAllowCheckout(true);
                        }
                      } else {
                        setPhoneVerificationStep(4);
                      }
                    }}
                  />
                </div>
              )}
              {phoneVerificationStep === 2 && (
                <div className='text-red-500 text-center'>{error}</div>
              )}
              {!temporarySession && phoneVerificationStep === 3 && !isPaid && (
                <div className='text-white text-center'>
                  <p className='text-sm text-white text-center'>
                    Thank you for verifying your phone number.
                  </p>
                </div>)
              }
              {!temporarySession && phoneVerificationStep === 3 && isPaid && (
                
              <StripePaymentForm eventId={ev.id!} items={state.items} publishableKey={publishableKey} onSuccess={onPaidCheckoutSuccess} />
              )
              }
              {(temporarySession || phoneVerificationStep === 4) && (
                <div className='flex flex-col gap-10'>
                  <div className='text-white text-center'>
                    <p className='text-sm text-white text-center'>
                      Please let us know a little bit about yourself before
                      continuing.
                    </p>
                  </div>
                  <LoginStepUserInfo
                    temporarySession={temporarySession ?? ''}
                    isForHost={false}
                    goToNextStep={() => {
                      setTemporarySession(null);
                      setPhoneVerificationStep(3);
                    }}
                    redirectToDestination={() => {
                      setTemporarySession(null);
                      setPhoneVerificationStep(3);
                    }}
                    redirectToForbidden={() => {
                      setPhoneVerificationStep(3);
                    }}
                  />
                </div>
              )}
              {phoneVerificationStep === 5 && (
                <GatherAttendeeDetails
                  eventId={ev.id!}
                  onSaved={() => {
                    router.push(`/tickets?eventId=${ev.id}`);
                  }}
                />
              )}
              {session && phoneVerificationStep === 0 && !isPaid && (
                <div className='text-white text-center'>
                  <p className='text-sm text-muted-foreground text-center'>
                    Press &quot;Get Tickets&quot; below to checkout.
                  </p>
                </div>
              )}

              {session && phoneVerificationStep === 0 && isPaid && (
                <StripePaymentForm eventId={ev.id!} items={state.items} publishableKey={publishableKey} onSuccess={onPaidCheckoutSuccess} />
              )}
            </div>
          </div>
        </div>

        {phoneVerificationStep !== 5 && !isPaid &&(
          <SheetFooter className='p-0'>
            <PrimaryColorButton
              disabled={(!session && !allowCheckout) || isPending}
              className='w-full h-11'
              primaryColor={ev.primary_color ?? '#000000'}
              onClick={onCheckout}>
              {isPending ? 'Processing...' : 'Get Tickets'}
            </PrimaryColorButton>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
    <CheckoutCompleteDialog
      event={ev}
      items={state.items}
      open={checkoutCompleteOpen}
      onOpenChange={onCheckoutCompleteDialogOpenChange}
    />
    </>
  );
}
