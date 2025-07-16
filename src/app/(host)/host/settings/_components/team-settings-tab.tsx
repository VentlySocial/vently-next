'use client'

import { Card, CardContent } from '@/components/ui/card';
import { TeamTable } from './team-table';
import { UserDTO } from '@/dal/dto/user.dto';
import { TeamAddButton } from './team-add-button';
import { useSession } from '@/components/session-provider';

export function TeamSettingsTab({ users }: { users: UserDTO[] }) {
  const { organization } = useSession();

  return (
    <div className='w-full'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl mt-4 mb-4'>Team Settings</h2>
      </div>
      <Card className='w-full bg-neutral-900 border-none'>
        <CardContent>
          <div className='space-y-4 w-full'>
            <div className='grid w-full gap-8'>
              <div className='flex flex-col'>
                <div className='mb-8'>
                  <div className='flex items-center gap-2 justify-between'>
                    <p className='text-sm text-neutral-400 mb-4'>
                      Add team members to your organization. They will be able
                      to access the organization resources and manage the
                      organization.
                    </p>
                    <TeamAddButton organizationId={organization!.id!} />
                  </div>
                </div>
                <TeamTable users={users} organization={organization!} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
