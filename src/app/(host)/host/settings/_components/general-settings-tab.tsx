'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/forms/form-field';
import { useState } from 'react';
import { PhysicalLocation } from '@/dal/dto/physical-location.dto';
import { useEffect } from 'react';
import {
  CheckUsernameAvailability,
  UpdateOrganization,
} from '../_actions/general-settings-actions';
import { Textarea } from '@/components/ui/textarea';
import { VentlyButton } from '@/components/vently-button';
import OrgPhotos from './org-photos';
import { useSession } from '@/components/session-provider';

export function GeneralSettingsTab() {

  const { organization, setOrganization } = useSession();

  useEffect(() => {
    if (organization) {
      setOrganizationName(organization.name);
      setUsername(organization.username);
      setPhotoId(organization.logo_url ?? undefined);
      setCoverId(organization.cover_image_id ?? undefined);
      setLocation(organization.primary_location ?? null);
      setBio(organization.bio ?? '');
    }
  }, [organization]);

  const [organizationName, setOrganizationName] = useState(organization?.name ?? '');
  const [usernameValid, setUsernameValid] = useState(false);
  const [usernameChecked, setUsernameChecked] = useState(false);
  const [username, setUsername] = useState(organization?.username ?? '');
  const [isUploading, setIsUploading] = useState(false);
  const [photoId, setPhotoId] = useState(organization?.logo_url ?? undefined);
  const [coverId, setCoverId] = useState(
    organization?.cover_image_id ?? undefined
  );
  const [location, setLocation] = useState<PhysicalLocation | null>(
    organization?.primary_location ?? null
  );
  const [bio, setBio] = useState(organization?.bio ?? '');
  const [success, setSuccess] = useState(false);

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

  const validateForm = () => {
    if (organizationName.length === 0) {
      return false;
    }
    if (username.length === 0) {
      return false;
    }
    if (location === null) {
      return false;
    }
    if (usernameChecked && !usernameValid) {
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (validateForm()) {
      await UpdateOrganization({
        ...organization!,
        name: organizationName,
        username: username,
        bio: bio,
        logo_url: photoId,
        cover_image_id: coverId,
      });
      setOrganization({
        ...organization!,
        name: organizationName,
        username: username,
        bio: bio,
        logo_url: photoId,
        cover_image_id: coverId,
      });
      setSuccess(true);
    }
  };

  return (
    <div className='w-full'>
      <h2 className='text-2xl mt-4 mb-4'>Organization Profile</h2>
      <Card className='w-full bg-neutral-900 border-none'>
        <CardContent>
          <div className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='flex flex-col'>
                <FormField label='Organization Name' required>
                  <Input
                    maxLength={50}
                    value={organizationName}
                    required
                    onChange={(e) => {
                      setOrganizationName(e.target.value);
                    }}
                    type='text'
                    className='w-full bg-neutral-800'
                  />
                </FormField>
              </div>
              <div className='flex flex-col'>
                <FormField
                  label='Username'
                  required
                  success={usernameChecked && usernameValid}
                  error={
                    (!usernameValid && usernameChecked)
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
              <div className='flex flex-col col-span-1 sm:col-span-2'>
                <OrgPhotos
                  photoId={photoId}
                  setPhotoId={setPhotoId}
                  coverId={coverId}
                  setCoverId={setCoverId}
                  onUploadingChanged={setIsUploading}
                />
              </div>

              <div className='col-span-1 sm:col-span-2 flex items-center space-x-2 mt-2'>
                <FormField label='Bio'>
                  <Textarea
                    id='bio'
                    name='bio'
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className='w-full h-[100px]'
                    rows={5}
                    maxLength={500}
                  />
                </FormField>
              </div>
            </div>
          </div>
          <div className='flex justify-end mt-8'>
            <VentlyButton onClick={handleSave} disabled={isUploading || !validateForm()} triggerSave={success} onUnTriggerSave={() => setSuccess(false)} triggerSaveText='Saved'>
              Save Changes
            </VentlyButton>
          </div>
         
        </CardContent>
      </Card>
    </div>
  );
}
