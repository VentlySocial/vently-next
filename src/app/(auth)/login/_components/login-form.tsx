'use client';

import Image from 'next/image';
import { VentlyLogo } from '@/components/vently-logo';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isLaunched } from '@/configs/client-flags';
import {
} from '@/app/(auth)/login/_actions/auth';

import Link from 'next/link';
import { useCallback, useEffect } from 'react';
import { LoginStepPhone } from './login-step-phone';
import { LoginStepCode } from './login-step-code';
import { LoginStepUserInfo } from './login-step-user-info';

import { LoginStepOrganization } from './login-step-organization';

export function LoginForm({
  isLoggedIn,
  isForHost,
  isForVently,
  redirectPath,
  isVentlyAdmin,
  isNewOrg,
}: {
  isLoggedIn: boolean;
  isForHost: boolean;
  isForVently: boolean;
  redirectPath: string | undefined;
  isVentlyAdmin?: boolean;
  isNewOrg?: boolean;
}) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const router = useRouter();

  // Remove all submission logic from LoginForm
  // Only coordinate state and step transitions
  const [step, setStep] = useState((isForHost && isLoggedIn) || isNewOrg ? 4 : 1);

  const [topText, setTopText] = useState('Welcome to Vently');

  const [temporarySession, setTemporarySession] = useState('');
  const [sendToUrl, setSendToUrl] = useState<string | null>(null);

  useEffect(() => {
    switch (step) {
      case 1:
        setTopText('Please enter your phone number below to get started.');
        break;
      case 2:
        setTopText('Please enter the verification code sent to your phone below.');
        break;
      case 3:
        setTopText('We do not have an account associated with this phone number. Please enter your name and other information below.');
        break;
      case 4:
        if (isNewOrg) {
          setTopText('Please enter the organization details below.');
        } else {
          setTopText('It looks like you are not associated with any organizations. Please enter your organization information below.');
        }
        break;
    }
  }, [step, isNewOrg]);

  const redirectToDestination = useCallback(() => {
    console.log("redirect to destination")
    console.log("redirect path", redirectPath)
    if (redirectPath) {
      console.log("redirecting to redirect path")
      setSendToUrl(redirectPath);
    } else {
      if (isForHost) {
        console.log("redirecting to events")
        setSendToUrl('/events');
      } else {
        console.log("redirecting to home")
        setSendToUrl('/');
      }
    }
  }, [isForHost, redirectPath]);

  useEffect(() => {
    if (sendToUrl && sendToUrl.length > 0) {
      router.push(sendToUrl);
    }
  }, [sendToUrl, router]);


  useEffect(() => {
    if (isLoggedIn && !isForHost) {
      redirectToDestination();
    }

    if (isLoggedIn && !isVentlyAdmin && isForVently) {
      setSendToUrl('/forbidden');
    }

    if (isLoggedIn && isForHost && isLaunched()) {
      setStep(4)
    }
  }, [isLoggedIn, isForHost, isVentlyAdmin, isForVently, redirectToDestination]);

  return (
    <div className='w-full flex mx-auto gap-8 h-[90vh] p-12'>
      <div className='w-full md:w-1/2 justify-center my-auto'>
        <div className='w-full md:w-3/4 mx-auto'>
          {/* Left content */}
          {/* Sign-in form container */}
          <div className='m-auto w-full space-y-6 gap-8'>
            {/* Header */}
            <div className='space-y-2 text-center gap-4 flex flex-col mb-12'>
              <div className='flex justify-center mb-4'>
                <VentlyLogo size={45} />
              </div>
              <h1 className='text-5xl font-bold mb-2'>Welcome to Vently</h1>
              <p className='text-muted-foreground'>{topText}</p>
            </div>
            {step === 1 && (
              <LoginStepPhone
                setPhoneNumber={setPhoneNumber}
                phoneNumber={phoneNumber}
                goToNextStep={() => setStep(2)}
              />
            )}
            {step === 2 && (
              <LoginStepCode
                phoneNumber={phoneNumber}
                goToNextStep={() => setStep(3)}
                redirectToDestination={redirectToDestination}
                setTemporarySession={setTemporarySession}
              />
            )}
            {step === 3 && (
              <LoginStepUserInfo
                temporarySession={temporarySession}
                isForHost={isForHost}
                goToNextStep={() => setStep(4)}
                redirectToDestination={redirectToDestination}
                redirectToForbidden={() => setSendToUrl('/forbidden')}
              />
            )}
            {step === 4 && (
              <LoginStepOrganization
                goToNextStep={redirectToDestination}
              />
            )}
            {/* Remove errorText and invalid && ( */}
            {/*   <p className='text-red-500'>{errorText}</p> */}
            {/* ) */}
            {/* Sign-in button */}
            <div className='mt-8 flex justify-center'>
              <Link href='/' className='text-sm text-muted-foreground'>
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className='hidden md:block w-1/2 relative rounded-2xl overflow-hidden'>
        <Image
          src='/sign-in-side.png'
          alt='Vently Product'
          fill
          className='opacity-80 object-cover'
        />
      </div>
    </div>
  );
}
