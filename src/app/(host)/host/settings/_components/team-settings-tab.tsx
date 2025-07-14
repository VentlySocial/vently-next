import { Card, CardContent } from '@/components/ui/card';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { TeamTable } from './team-table';
import { UserDTO } from '@/dal/dto/user.dto';
import { TeamAddButton } from './team-add-button';

export function TeamSettingsTab({ users, organization }: { users: UserDTO[], organization: OrganizationDTO }) {
  return (
    <div className='w-full'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl mt-4 mb-4'>Team Settings</h2>
        <TeamAddButton organizationId={organization.id!} />
      </div>
      <Card className='w-full bg-neutral-900 border-none'>
        <CardContent>
          <div className='space-y-4 w-full'>
            <div className='grid w-full gap-12'>

              <div className='flex flex-col'>
                <p className='text-sm text-neutral-400 mb-4'>
                  Add team members to your organization. They will be able to access
                  the organization resources and manage the organization.
                </p>
                <TeamTable users={users} organization={organization} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
