import {
  UnderlinedTabs,
  UnderlinedTabsContent,
  UnderlinedTabsList,
  UnderlinedTabsTrigger,
} from '@/components/underlined-tabs';
import { Suspense } from 'react';
import { ConsumerProfileTab } from './consumer-profile-tab';
import { SmsOptIn } from '../page';
import { NotificationsTab } from './notifications-tab';

export function ConsumerSettingsContainer({ smsOptIns }: { smsOptIns: SmsOptIn[] }) {
  return (
    <div className='w-full max-w-[1232px] space-y-6'>
      <UnderlinedTabs defaultValue='profile'>
        <UnderlinedTabsList>
          <UnderlinedTabsTrigger value='profile'>Profile</UnderlinedTabsTrigger>
          <UnderlinedTabsTrigger value='notifications'>Notifications</UnderlinedTabsTrigger>
        </UnderlinedTabsList>
        <UnderlinedTabsContent value='profile'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <ConsumerProfileTab />
            </div>
          </Suspense>
        </UnderlinedTabsContent>
        <UnderlinedTabsContent value='notifications'>
          <Suspense>
            <div className='flex flex-col gap-[24px]'>
              <NotificationsTab smsOptIns={smsOptIns} />
            </div>
          </Suspense>
        </UnderlinedTabsContent>
      </UnderlinedTabs>
    </div>
  );
}
