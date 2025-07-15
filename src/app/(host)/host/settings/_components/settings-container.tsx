import {
  UnderlinedTabs,
  UnderlinedTabsContent,
  UnderlinedTabsList,
  UnderlinedTabsTrigger,
} from '@/components/underlined-tabs';
import { OrganizationDTO } from '@/dal/dto/organization.dto';

import { Suspense } from 'react';
import { GeneralSettingsTab } from './general-settings-tab';
import { TeamSettingsTab } from './team-settings-tab';
import { userService } from '@/dal/services/user-service';

export async function SettingsContainer({ organization, mapApiKey }: { organization: OrganizationDTO, mapApiKey: string }) {

  const users = await userService.getUsersByOrganization(organization.id!);
  console.log(users);

  return (
    <div className='w-full max-w-[1232px] space-y-6'>
      <UnderlinedTabs defaultValue='profile'>
        <UnderlinedTabsList>
          <UnderlinedTabsTrigger value='profile'>Profile</UnderlinedTabsTrigger>
          <UnderlinedTabsTrigger value='team'>Team</UnderlinedTabsTrigger>
        </UnderlinedTabsList>
        <UnderlinedTabsContent value='profile'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <GeneralSettingsTab apiKey={mapApiKey} organization={organization} />
            </div>
          </Suspense>
        </UnderlinedTabsContent>

        <UnderlinedTabsContent value='team'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <TeamSettingsTab users={users} organization={organization} />
            </div>
          </Suspense>
        </UnderlinedTabsContent>
      </UnderlinedTabs>
    </div>
  );
}
