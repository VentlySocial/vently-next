'use client';

import Image from 'next/image';
import { VentlyLogo } from '@/components/vently-logo';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { isLaunched } from '@/configs/client-flags';
import {
} from '@/app/(auth)/login/_actions/auth';

import Link from 'next/link';
import { useEffect } from 'react';
import { LoginStepPhone } from './login-step-phone';
import { LoginStepCode } from './login-step-code';
import { LoginStepUserInfo } from './login-step-user-info';

import { LoginStepOrganization } from './login-step-organization';

export function LoginForm({
  isLoggedIn,
  apiKey,
  isVentlyAdmin,
}: {
  isLoggedIn: boolean;
  apiKey: string;
  isVentlyAdmin?: boolean;
}) {
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect');
  const isForHost = searchParams.get('forHost') === 'true' ? true : false;
  const isForVently = searchParams.get('forVently') === 'true' ? true : false;
  const [phoneNumber, setPhoneNumber] = useState('');
  const router = useRouter();

  // Remove all submission logic from LoginForm
  // Only coordinate state and step transitions
  const [step, setStep] = useState(isForHost && isLoggedIn ? 4 : 1);

  const [topText, setTopText] = useState('Welcome to Vently');

  const [temporarySession, setTemporarySession] = useState('');
  const [sendToUrl, setSendToUrl] = useState<string | null>(null);

  useEffect(() => {
    switch (step) {
      case 1:
        setTopText('Enter your phone number to get started');
        break;
      case 2:
        setTopText('Enter the code sent to your phone');
        break;
      case 3:
        setTopText('Enter your name and other information');
        break;
      case 4:
        setTopText('Create an organization');
        break;
    }
  }, [step]);

  const redirectToDestination = () => {
    if (redirectPath) {
      setSendToUrl(redirectPath);
    } else {
      if (isForHost) {
        setSendToUrl('/events');
      } else {
        setSendToUrl('/tickets');
      }
    }
  };

  useEffect(() => {
    console.log(sendToUrl);
    if (sendToUrl && sendToUrl.length > 0) {
      router.push(sendToUrl);
    }
  }, [sendToUrl, router]);

  if (isLoggedIn && !isForHost) {
    redirectToDestination();
  }

  if (isLoggedIn && !isVentlyAdmin && isForVently) {
    setSendToUrl('/forbidden');
  }

  if (isLoggedIn && isForHost && isLaunched()) {
    setStep(4)
  }

  return (
    <div className='w-full flex mx-auto gap-8'>
      <div className='w-1/2 justify-center my-auto'>
        <div className='w-3/4 mx-auto'>
          {/* Left content */}
          {/* Sign-in form container */}
          <div className='m-auto w-full space-y-6 gap-8'>
            {/* Header */}
            <div className='space-y-2 text-center gap-4 flex flex-col mb-12'>
              <div className='flex justify-center mb-4'>
                <VentlyLogo size={30} />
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
                apiKey={apiKey}
                goToNextStep={redirectToDestination}
              />
            )}
            {/* Remove errorText and invalid && ( */}
            {/*   <p className='text-red-500'>{errorText}</p> */}
            {/* ) */}
            {/* Sign-in button */}
            <div className='mt-8 flex justify-center'>
              <Link href='/' className='text-sm text-muted-foreground'>
                Cancel and go home...
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className='w-1/2'>
        <Image
          src='/sign-in-side.png'
          alt='Vently Product'
          width={1337}
          height={1800}
        />
      </div>
    </div>
  );
}
