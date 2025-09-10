'use client';

import { useEffect, useState } from 'react';
import { useSession } from '@/components/session-provider';
import { LoginStepPhone } from '@/app/(auth)/login/_components/login-step-phone';
import { LoginStepCode } from '@/app/(auth)/login/_components/login-step-code';
import { LoginStepUserInfo } from '@/app/(auth)/login/_components/login-step-user-info';
import { TicketCheckoutItem } from '@/dal/dto/ticket-checkout-item.dto';

export interface TicketCheckoutState {
  items: TicketCheckoutItem[];
}

export default function GroupInviteLogin({onLoggedIn}: {onLoggedIn: () => void}) {
  const [phone, setPhone] = useState('');
  const [temporarySession, setTemporarySession] = useState<string | null>();
  const [phoneVerificationStep, setPhoneVerificationStep] = useState(0);
  const { session } = useSession();

  let hasTemporarySession = false;

  useEffect(() => {
    if (temporarySession) {
      setPhoneVerificationStep(4);
    }
  }, [temporarySession]);


  useEffect(() => {
    if (session) {
      onLoggedIn();
    }
  }, [session, onLoggedIn]);

  return (
    <>
        <div className='flex-1 overflow-y-auto px-1 pt-1'>
          <div className='flex flex-col gap-8'>
            <div className='w-full items-center gap-2 bg-white/5 rounded-xl p-4'>
              {!session && phoneVerificationStep === 0 && (
                <div className='flex flex-col gap-10'>
                  <div className='text-white text-center'>
                    <p className='text-sm text-white text-center'>
                      Please enter your phone number below.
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
                      setPhoneVerificationStep(3);
                    }}
                    setTemporarySession={(val) => {
                      hasTemporarySession = true;
                      setTemporarySession(val);
                      setPhoneVerificationStep(4);
                    }}
                    redirectToDestination={() => {
                      if (!hasTemporarySession) {
                        setPhoneVerificationStep(3);
                      } else {
                        setPhoneVerificationStep(4);
                      }
                    }}
                  />
                </div>
              )}
              {(temporarySession) && (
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
                      onLoggedIn();
                    }}
                    redirectToDestination={() => {
                      onLoggedIn();
                    }}
                    redirectToForbidden={() => {
                      setPhoneVerificationStep(0);
                    }}
                  />
                </div>
              )}
              

            </div>
          </div>
        </div>
        </>
  );
}
