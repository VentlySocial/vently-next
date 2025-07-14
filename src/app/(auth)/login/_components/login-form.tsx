'use client';

import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { VentlyLogo } from '@/components/vently-logo';
import { VentlyButton } from '@/components/vently-button';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import {
  CheckUsernameAvailability,
  CreateOrganization,
  SendVerificationCode,
  UpdateUser,
} from '@/app/(auth)/login/_actions/auth';
import { VerifyCode } from '@/app/(auth)/login/_actions/auth';
import { InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { InputOTP } from '@/components/ui/input-otp';
import { FormField } from '@/components/forms/form-field';
import { Checkbox } from '@/components/ui/checkbox';
import Link from 'next/link';
import { useEffect } from 'react';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { LocationPicker } from '@/components/location-picker';
import { Textarea } from '@/components/ui/textarea';
import { APIProvider } from '@vis.gl/react-google-maps';
import { PhoneInput } from '@/components/phone-input';
import { VentlyMap } from '@/components/ui/map';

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
  const router = useRouter();

  const redirectToDestination = () => {
    if (redirectPath) {
      router.push(redirectPath);
    } else {
      if (isForHost) {
        router.push('/events');
      } else {
        router.push('/tickets');
      }
    }
  };

  if (isLoggedIn && !isForHost) {
    redirectToDestination();
  }

  if (isLoggedIn && !isVentlyAdmin && isForVently) {
    router.push('/forbidden');
  }

  const [step, setStep] = useState(isForHost && isLoggedIn ? 4 : 1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const [continueButtonText, setContinueButtonText] = useState('Send Code');
  const [topText, setTopText] = useState('Welcome to Vently');
  const [errorText, setErrorText] = useState('');

  const [temporarySession, setTemporarySession] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [terms, setTerms] = useState(false);

  const [organizationName, setOrganizationName] = useState('');
  const [username, setUsername] = useState('');
  const [usernameValid, setUsernameValid] = useState(false);
  const [usernameChecked, setUsernameChecked] = useState(false);
  const [location, setLocation] = useState<PhysicalLocation | null>(null);
  const [mapVisible, setMapVisible] = useState(false);
  const [mapLat, setMapLat] = useState(360);
  const [mapLong, setMapLong] = useState(360);
  const [bio, setBio] = useState('');

  const gotoStep = (step: number) => {
    setStep(step);
  };

  const isValid = () => {
    if (step === 1) {
      return true;
    } else if (step === 2) {
      return true;
    } else if (step === 3) {
      if (firstName.length === 0) {
        setErrorText('First name is required');
        return false;
      }
      if (!terms) {
        setErrorText('You must agree to the terms and conditions');
        return false;
      }
      return true;
    } else if (step === 4) {
      if (organizationName.length === 0) {
        setErrorText('Organization name is required');
        return false;
      }
      if (username.length === 0) {
        setErrorText('Username is required');
        return false;
      }
      if (!location) {
        setErrorText('Location is required');
        return false;
      }
      return true;
    }
  };

  useEffect(() => {
    if (step === 1) {
      setContinueButtonText('Send Code');
      setTopText('Please enter your phone number.');
    } else if (step === 2) {
      setContinueButtonText('Verify Code');
      setTopText(
        'Please enter the verification code which was sent to your phone number.'
      );
    } else if (step === 3) {
      setContinueButtonText('Create Account');
      setTopText(
        'It looks like you are a new user. Please fill out the following information to create your account.'
      );
    } else if (step === 4) {
      setContinueButtonText('Create Organization');
      setTopText(
        'Please fill out the following information to create your organization.'
      );
    }
  }, [step]);

  const checkUsername = async (username: string) => {
    const response = await CheckUsernameAvailability(username);
    setUsernameValid(response);
    setUsernameChecked(true);
  };

  const onUsernameBlur = async () => {
    if (username.length > 0) {
      await checkUsername(username);
    } else {
      setUsernameChecked(false);
    }
  };

  const handleStepOneContinue = async (phone: string) => {
    try {
      setIsSubmitting(true);
      const response = await SendVerificationCode(phone);

      if (!response.success) {
        throw new Error('Failed to send verification code');
      }
      gotoStep(2);
    } catch (error) {
      console.error('Error sending verification code:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStepTwoContinue = async (phone: string, code: string) => {
    try {
      setIsSubmitting(true);
      setInvalid(false);
      const response = await VerifyCode(phone, code);

      if (!response.success) {
        throw new Error('Failed to verify code');
      }

      if (response.isNewUser) {
        setIsSubmitting(false);
        if (response.temporarySessionPayload) {
          setTemporarySession(response.temporarySessionPayload);
        }
        gotoStep(3);
      } else {
        setIsSubmitting(false);
        if (isForHost) {
          if (!response.isHost) {
          }
          redirectToDestination();
        }

        redirectToDestination();
      }
    } catch (error) {
      console.error('Error sending verification code:', error);
      setInvalid(true);
    }
  };

  const handleStepThreeContinue = async (
    firstName: string,
    lastName: string,
    instagram: string
  ) => {
    try {
      setIsSubmitting(true);
      setInvalid(false);
      const response = await UpdateUser(
        firstName,
        lastName,
        instagram,
        temporarySession
      );
      if (!response.success) {
        setIsSubmitting(false);
        setErrorText('Failed to update user');
        setInvalid(true);
      } else {
        setIsSubmitting(false);
        if (isForHost && !response.isHost) {
          gotoStep(4);
        } else {
          redirectToDestination();
        }
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setIsSubmitting(false);
      setErrorText('Failed to update user');
      setInvalid(true);
    }
  };

  const handleStepFourContinue = async (
    organizationName: string,
    username: string,
    location?: PhysicalLocation,
    bio?: string
  ) => {
    try {
      setIsSubmitting(true);
      setInvalid(false);
      const response = await CreateOrganization(
        organizationName,
        username,
        bio || '',
        location
      );
      if (!response.success) {
        setIsSubmitting(false);
        setErrorText('Failed to create organization');
        setInvalid(true);
      } else {
        setIsSubmitting(false);
        redirectToDestination();
      }
    } catch (error) {
      console.error('Error creating organization:', error);
    }
  };

  async function handleContinue(val?: string) {
    if (step === 1) {
      if (isValid()) {
        setInvalid(false);
        await handleStepOneContinue(phoneNumber);
      } else {
        setInvalid(true);
      }
    } else if (step === 2) {
      if (isValid()) {
        setInvalid(false);
        await handleStepTwoContinue(phoneNumber, val || code);
      } else {
        setInvalid(true);
      }
    } else if (step === 3) {
      if (isValid()) {
        setInvalid(false);
        await handleStepThreeContinue(firstName, lastName, instagram);
      } else {
        setInvalid(true);
      }
    } else if (step === 4) {
      if (isValid()) {
        setInvalid(false);
        await handleStepFourContinue(
          organizationName,
          username,
          location || undefined,
          bio
        );
      } else {
        setInvalid(true);
      }
    }
  }

  useEffect(() => {
    if (location) {
      setMapVisible(true);
      setMapLat(location.coordinates.latitude);
      setMapLong(location.coordinates.longitude);
    } else {
      setMapVisible(false);
    }
  }, [location]);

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
              <p className='text-muted-foreground text-xl'>{topText}</p>
            </div>

            {step === 1 && (
              <div className='space-y-4'>
                <div className='w-[300px] mx-auto'>
                  <PhoneInput
                    name='phoneNumber'
                    type='tel'
                    defaultCountry='US'
                    required
                    value={phoneNumber}
                    onChange={(e: string) => setPhoneNumber(e)}
                  />
                </div>
                {invalid && (
                  <p className='text-red-500'>Invalid phone number</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className='space-y-4'>
                <InputOTP
                  maxLength={5}
                  containerClassName='group flex items-center has-[:disabled]:opacity-30 w-full'
                  onComplete={async (value) => {
                    setCode(value);
                    if (value.length === 5) {
                      await handleContinue(value);
                    }
                  }}>
                  <InputOTPGroup className='w-full justify-between gap-8'>
                    <InputOTPSlot
                      className='flex-1 h-20 text-4xl text-white'
                      index={0}
                    />
                    <InputOTPSlot
                      className='flex-1 h-20 text-4xl text-white'
                      index={1}
                    />
                    <InputOTPSlot
                      className='flex-1 h-20 text-4xl text-white'
                      index={2}
                    />
                    <InputOTPSlot
                      className='flex-1 h-20 text-4xl text-white'
                      index={3}
                    />
                    <InputOTPSlot
                      className='flex-1 h-20 text-4xl text-white'
                      index={4}
                    />
                  </InputOTPGroup>
                </InputOTP>
                {invalid && <p className='text-red-500'>Invalid code</p>}
              </div>
            )}

            {step == 3 && (
              <div className='space-y-4'>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div className='flex flex-col'>
                    <FormField label='First Name' required>
                      <Input
                        id='firstName'
                        name='firstName'
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        type='text'
                        required
                        className='w-full'
                      />
                    </FormField>
                  </div>
                  <div className='flex flex-col'>
                    <FormField label='Last Name'>
                      <Input
                        id='lastName'
                        name='lastName'
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        type='text'
                        className='w-full'
                      />
                    </FormField>
                  </div>
                  <div className='col-span-1 sm:col-span-2 flex flex-col'>
                    <FormField label='Instagram'>
                      <Input
                        id='instagram'
                        name='instagram'
                        type='text'
                        className='w-full'
                        value={instagram}
                        placeholder='@username'
                        onChange={(e) => setInstagram(e.target.value)}
                      />
                    </FormField>
                  </div>
                  <div className='col-span-1 sm:col-span-2 flex items-center space-x-2 mt-2'>
                    <Checkbox
                      id='terms'
                      name='terms'
                      checked={terms}
                      required
                      onCheckedChange={(checked) => setTerms(checked === true)}
                      className='h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary'
                    />
                    <label
                      htmlFor='terms'
                      className='text-sm text-muted-foreground'>
                      I agree to the{' '}
                      <Link href='/terms'>terms and conditions</Link> and{' '}
                      <Link href='/privacy'>privacy policy</Link>.{' '}
                      <span className='text-red-500 ml-1'>*</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {step == 4 && (
              <div className='space-y-4'>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div className='flex flex-col'>
                    <FormField label='Organization Name' required>
                      <Input
                        id='organizationName'
                        name='organizationName'
                        maxLength={50}
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        type='text'
                        className='w-full'
                      />
                    </FormField>
                  </div>
                  <div className='flex flex-col'>
                    <FormField
                      label='Username'
                      required
                      success={
                        usernameChecked === true && usernameValid === true
                      }
                      error={
                        !usernameValid && usernameChecked
                          ? 'Username is already taken'
                          : undefined
                      }>
                      <Input
                        id='username'
                        name='username'
                        maxLength={15}
                        type='text'
                        value={username}
                        onBlur={onUsernameBlur}
                        onChange={(e) => setUsername(e.target.value)}
                        className='w-full'
                      />
                    </FormField>
                  </div>
                  <div className='col-span-1 sm:col-span-2 flex flex-col'>
                    <APIProvider apiKey={apiKey}>
                      <FormField label='Location'>
                        <LocationPicker
                          location={location}
                          setLocation={(location) => {
                            setLocation(location);
                            console.log(location);
                          }}
                        />
                      </FormField>
                      <VentlyMap
                        props={{
                          lat: mapLat,
                          long: mapLong,
                          visible: mapVisible,
                          hideIcon: true,
                        }}
                      />
                    </APIProvider>
                  </div>
                  <div className='col-span-1 sm:col-span-2 flex items-center space-x-2 mt-2'>
                    <FormField label='Bio'>
                      <Textarea
                        id='bio'
                        name='bio'
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className='w-full'
                        rows={3}
                        maxLength={500}
                      />
                    </FormField>
                  </div>
                </div>
              </div>
            )}

            {errorText && invalid && (
              <p className='text-red-500'>{errorText}</p>
            )}
            {/* Sign-in button */}
            <VentlyButton
              className='w-full mt-12'
              onClick={() => handleContinue()}
              disabled={isSubmitting}>
              {continueButtonText}
            </VentlyButton>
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
