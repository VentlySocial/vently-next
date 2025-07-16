"use client"

import { Input } from '@/components/ui/input';
import { FormField } from '@/components/forms/form-field';
import { Textarea } from '@/components/ui/textarea';
import React, { useState } from 'react';
import { CheckUsernameAvailability, CreateOrganization } from '@/app/(auth)/login/_actions/auth';
import { VentlyButton } from '@/components/vently-button';

interface LoginStepOrganizationProps {
  goToNextStep: () => void;
}

export function LoginStepOrganization({
  goToNextStep,
}: LoginStepOrganizationProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [username, setUsername] = useState('');
  const [usernameValid, setUsernameValid] = useState(false);
  const [usernameChecked, setUsernameChecked] = useState(false);
  const [bio, setBio] = useState('');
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

  async function handleContinue() {
    if (!organizationName) {
      setError('Organization name is required');
      return;
    }
    if (!username) {
      setError('Username is required');
      return;
    }
    if (!location) {
      setError('Location is required');
      return;
    }
    setError(null);
    setLoading(true);
    const response = await CreateOrganization(
      organizationName,
      username,
      bio || ''
    );
    setLoading(false);
    if (!response.success) {
      setError('Failed to create organization');
      return;
    }
    goToNextStep();
  }

  return (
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
            success={usernameChecked === true && usernameValid === true}
            error={!usernameValid && usernameChecked ? 'Username is already taken' : undefined}
          >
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
      {error && <p className='text-red-500'>{error}</p>}
      <VentlyButton type='button' className='w-[75%] mt-4 mx-auto' onClick={handleContinue} disabled={loading}>
        Create Organization
      </VentlyButton>
    </div>
  );
} 