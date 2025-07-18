import {
  UnderlinedTabs,
  UnderlinedTabsContent,
  UnderlinedTabsList,
  UnderlinedTabsTrigger,
} from '@/components/underlined-tabs';
import { OrganizationDTO } from '@/dal/dto/organization.dto';

import { Suspense } from 'react';
import { ProfileSettingsTab } from './profile-settings-tab';
import { GeneralSettingsTab } from './general-settings-tab';
import { TeamSettingsTab } from './team-settings-tab';
import { userService } from '@/dal/services/user-service';

export async function SettingsContainer({
  organization,
  canDelete,
}: {
  organization: OrganizationDTO;
  canDelete: boolean;
}) {
  const users = await userService.getUsersByOrganization(organization.id!);
  console.log(users);

  return (
    <div className='w-full max-w-[1232px] space-y-6'>
      <UnderlinedTabs defaultValue='profile'>
        <UnderlinedTabsList>
          <UnderlinedTabsTrigger value='profile'>Profile</UnderlinedTabsTrigger>
          <UnderlinedTabsTrigger value='team'>Team</UnderlinedTabsTrigger>
          {canDelete && (
            <UnderlinedTabsTrigger value='general'>
              General
            </UnderlinedTabsTrigger>
          )}
        </UnderlinedTabsList>
        <UnderlinedTabsContent value='profile'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <ProfileSettingsTab />
            </div>
          </Suspense>
        </UnderlinedTabsContent>

        <UnderlinedTabsContent value='team'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <TeamSettingsTab users={users} />
            </div>
          </Suspense>
        </UnderlinedTabsContent>

        {canDelete && (
          <UnderlinedTabsContent value='general'>
            <Suspense>
              <div className='flex flex-col gap-[24px]'>
                <GeneralSettingsTab />
              </div>
            </Suspense>
          </UnderlinedTabsContent>
        )}
      </UnderlinedTabs>
    </div>
  );
}
