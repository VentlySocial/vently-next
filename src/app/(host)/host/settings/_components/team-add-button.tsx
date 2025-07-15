'use client';

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Plus } from 'lucide-react';
import { addTeamMember } from '../_actions/team-settings';
import { VentlyButton } from '@/components/vently-button';
import { PhoneInput } from '@/components/phone-input';
import { OrganizationRole } from '@/dal/dto/user.dto';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function TeamAddButton({ organizationId }: { organizationId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [role, setRole] = useState<OrganizationRole>(OrganizationRole.ADMIN);
  const [phoneNumber, setPhoneNumber] = useState<string>('');

  const [isError, setIsError] = useState(false);

  function clear() {
    setPhoneNumber('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setIsError(false);

    const success = await addTeamMember(organizationId, phoneNumber, role);
    setIsLoading(false);
    if (!success) {
      setIsError(true);
    } else {
      clear();
      setIsOpen(false);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <VentlyButton>
          <Plus className='mr-2 h-4 w-4' />
          Add Team Member
        </VentlyButton>
      </SheetTrigger>
      <SheetContent className='p-6'>
        <SheetHeader>
          <SheetTitle>Add Team Member</SheetTitle>
        </SheetHeader>
        <div className='space-y-2 flex flex-col gap-4'>
          <div className='flex flex-col gap-2'>
            <Label
              htmlFor='phoneNumber'
              className='text-sm text-neutral-400 mb-2'>
              Phone Number
            </Label>
            <PhoneInput
              id='phoneNumber'
              value={phoneNumber}
              defaultCountry='US'
              className='w-full'
              onChange={(e) => setPhoneNumber(e)}
              placeholder='Enter phone number'
              required
            />
            {isError && (
              <div className='text-sm text-red-500'>
                No user was found with this phone number. Please have them first
                create an account on Vently.
              </div>
            )}
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='role' className='text-sm text-neutral-400 mb-2'>
              Role
            </Label>
            <Select
              name='role'
              value={role}
              onValueChange={(value) => setRole(value as OrganizationRole)}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Select Role' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={OrganizationRole.ADMIN}>Admin</SelectItem>
                <SelectItem value={OrganizationRole.VOLUNTEER}>
                  Volunteer
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <SheetFooter>
          <VentlyButton
            type='submit'
            disabled={isLoading}
            onClick={handleSubmit}>
            Add Team Member
          </VentlyButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
