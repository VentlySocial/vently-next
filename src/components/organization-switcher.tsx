import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { Avatar, AvatarImage, AvatarFallback } from '@radix-ui/react-avatar';
import { getImageUrl } from '@/lib/images';
import { useState } from 'react';
import { Input } from './ui/input';

interface OrganizationSwitcherDialogProps {
  open: boolean;
  organizations: OrganizationDTO[];
  selectedOrganizationId?: string;
  onSelect: (org: OrganizationDTO) => void;
  onChange: (isOpen: boolean) => void;
  onClose: () => void;
  children: React.ReactNode;
}

export function OrganizationSwitcherDialog({
  open,
  organizations,
  selectedOrganizationId,
  onSelect,
  onChange,
  onClose,
  children,
}: OrganizationSwitcherDialogProps) {
  const [filter, setFilter] = useState('');

  const getInitials = (org: OrganizationDTO) => {
    if (!org) return 'U';
    if (org.name && org.name.length > 1) {
      return org.name.charAt(0) + org.name.charAt(1);
    }
    if (org.name && org.name.length > 0) {
      return org.name.charAt(0);
    }
    return 'U';
  };

  return (
    <Dialog open={open} onOpenChange={onChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className='max-w-md w-full bg-neutral-900 border-none rounded-lg'>
        <DialogHeader>
          <DialogTitle>Switch Organization</DialogTitle>
          <DialogDescription>
            All the organizations you are a member of are shown below. Select
            the organization you would like to manage.
          </DialogDescription>
        </DialogHeader>
        {organizations.length > 6 && (
          <div className='w-full'>
            <Input
              placeholder='Filter organizations...'
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        )}
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-6 py-4 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-neutral-900 pr-2'>
          {organizations
            .filter((org) =>
              org.name.toLowerCase().includes(filter.toLowerCase())
            )
            .map((org) => (
              <button
                key={org.id}
                type='button'
                disabled={selectedOrganizationId === org.id}
                className={cn(
                  'flex flex-col items-center gap-2 p-3 rounded-xl border transition-colors focus:outline-none',
                  selectedOrganizationId === org.id
                    ? 'border-primary bg-primary/10'
                    : 'border-muted hover:border-primary'
                )}
                onClick={() => onSelect(org)}
                aria-pressed={selectedOrganizationId === org.id}>
                <Avatar className='cursor-pointer w-[56px] h-[56px]'>
                  <AvatarImage
                    className='rounded-full w-[56px] h-[56px]'
                    src={org.logo_url ? getImageUrl(org.logo_url) : undefined}
                    width={56}
                    height={56}
                  />
                  <AvatarFallback>
                    <div className='w-[56px] h-[56px] rounded-full bg-blue-500 flex items-center justify-center'>
                      {getInitials(org).toUpperCase()}
                    </div>
                  </AvatarFallback>
                </Avatar>

                <span className='text-sm font-medium text-center truncate max-w-[6rem]'>
                  {org.name}
                </span>
              </button>
            ))}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose} className='w-full'>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
