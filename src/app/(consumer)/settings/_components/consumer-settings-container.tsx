import {
  UnderlinedTabs,
  UnderlinedTabsContent,
  UnderlinedTabsList,
  UnderlinedTabsTrigger,
} from '@/components/underlined-tabs';
import { Suspense } from 'react';
import { ConsumerProfileTab } from './consumer-profile-tab';
import { UserDTO } from '@/dal/dto/user.dto';

export function ConsumerSettingsContainer({ user }: { user: UserDTO }) {
  return (
    <div className='w-full max-w-[1232px] space-y-6'>
      <UnderlinedTabs defaultValue='profile'>
        <UnderlinedTabsList>
          <UnderlinedTabsTrigger value='profile'>Profile</UnderlinedTabsTrigger>
        </UnderlinedTabsList>
        <UnderlinedTabsContent value='profile'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <ConsumerProfileTab user={user} />
            </div>
          </Suspense>
        </UnderlinedTabsContent>

      </UnderlinedTabs>
    </div>
  );
}
