'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/forms/form-field';
import { useState } from 'react';
import { UpdateProfile } from '../_actions/profile-actions';
import { VentlyButton } from '@/components/vently-button';
import { UserDTO } from '@/dal/dto/user.dto';
import ProfilePhoto from './profile-photo';
import { CheckCircle } from 'lucide-react';

export function ConsumerProfileTab({ user }: { user: UserDTO }) {
  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name);
  const [instagram, setInstagram] = useState(user.instagram);
  const [success, setSuccess] = useState(false);

  const [imageId, setImageId] = useState(user.profile_photo_id);

  const validateForm = () => {
    if (firstName.length === 0) {
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (validateForm()) {
      await UpdateProfile(user.id!, firstName, lastName, instagram, imageId);
      setSuccess(true);
    }
  };

  return (
    <div className='w-full'>
      <h2 className='text-2xl mt-4 mb-4'>Profile</h2>
      <Card className='w-full bg-neutral-900 border-none'>
        <CardContent>
          <div className='flex flex-row space-y-0'>
            <ProfilePhoto photoId={imageId} setPhotoId={setImageId} />
            <div className='flex-1'>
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
                </div>
              </div>
              <div className='flex justify-end mt-8'>
                <VentlyButton onClick={handleSave} disabled={!validateForm()}>
                  Save Changes
                </VentlyButton>
               
              </div>
              {success && (
                  <div className='text-sm text-green-600 m-6 flex justify-end'>
                    <CheckCircle className='w-4 h-4 mr-2' />
                    Changes saved successfully
                  </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
