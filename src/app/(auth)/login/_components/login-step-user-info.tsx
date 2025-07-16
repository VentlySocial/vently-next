"use client"

import { Input } from '@/components/ui/input';
import { FormField } from '@/components/forms/form-field';
import { Checkbox } from '@/components/ui/checkbox';
import { isLaunched } from '@/configs/client-flags';
import Link from 'next/link';
import React, { useState } from 'react';
import { UpdateUser } from '@/app/(auth)/login/_actions/auth';
import { VentlyButton } from '@/components/vently-button';

interface LoginStepUserInfoProps {
  temporarySession: string;
  isForHost: boolean;
  goToNextStep: () => void;
  redirectToDestination: () => void;
  redirectToForbidden: () => void;
}

export function LoginStepUserInfo({
  temporarySession,
  isForHost,
  goToNextStep,
  redirectToDestination,
  redirectToForbidden,
}: LoginStepUserInfoProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [terms, setTerms] = useState(false);

  async function handleContinue() {
    if (!firstName) {
      setError('First name is required');
      return;
    }
    if (!terms) {
      setError('You must agree to the terms and conditions');
      return;
    }
    setError(null);
    setLoading(true);
    const response = await UpdateUser(firstName, lastName, instagram, temporarySession);
    setLoading(false);
    if (!response.success) {
      setError('Failed to update user');
      return;
    }
    if (isLaunched()) { 
        if (isForHost && !response.isHost) {
            goToNextStep();
        } else {
            redirectToDestination();
        }
    } else {
        if (isForHost && !response.isHost) {
            redirectToForbidden();
        } else {
            redirectToDestination();
        }
    }
  }

  return (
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
          <label htmlFor='terms' className='text-sm text-muted-foreground' onClick={() => setTerms(!terms)}>
            I agree to the{' '}
            <Link target='_blank' href='/terms'>terms and conditions</Link> and{' '}
            <Link target='_blank' href='/privacy'>privacy policy</Link>.{' '}
            <span className='text-red-500 ml-1'>*</span>
          </label>
        </div>
      </div>
      {error && <p className='text-red-500'>{error}</p>}
      <VentlyButton type='button' className='w-[75%] mt-4 mx-auto' onClick={handleContinue} disabled={loading}>
        Save
      </VentlyButton>
    </div>
  );
} 