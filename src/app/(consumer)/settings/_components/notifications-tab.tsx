'use client';

import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UpdateSmsOptIn } from '../_actions/profile-actions';
import { SmsOptIn } from '../page';
import { useState } from 'react';

export function NotificationsTab({ smsOptIns }: { smsOptIns: SmsOptIn[] }) {
  const [notifications, setNotifications] = useState<SmsOptIn[]>(smsOptIns);
  const [ventlySmsOptIn, setVentlySmsOptIn] = useState<boolean>(
    smsOptIns.find((optIn) => optIn.isVently)?.smsOptIn ?? false
  );

  const handleSmsOptInChange = (smsOptIn: SmsOptIn, value: string) => {
    const checked = value === 'enabled';
    UpdateSmsOptIn(smsOptIn.organizationId, checked);
    setNotifications(
      notifications.map((notification) =>
        notification.organizationId === smsOptIn.organizationId
          ? { ...notification, smsOptIn: checked }
          : notification
      )
    );
  };

  return (
    <div className='w-full'>
      <h2 className='text-2xl mt-4 mb-4'>Notifications</h2>
      <div className='flex flex-col gap-8'>
        <Card className='w-full bg-neutral-900 border-none'>
          <CardContent>
            <div className='flex flex-col gap-4'>
              <p className='text-sm text-muted-foreground mb-2'>
                Manage your SMS notification preferences for Vently.
              </p>
              <div className='flex flex-col gap-4'>
                <Select
                  value={ventlySmsOptIn ? 'enabled' : 'disabled'}
                  onValueChange={(value) =>
                    setVentlySmsOptIn(value === 'enabled')
                  }>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='enabled'>
                      Allow SMS messages from Vently
                    </SelectItem>
                    <SelectItem value='disabled'>
                      Do not allow any SMS messages from Vently
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        { ventlySmsOptIn && (
          

        <Card className='w-full bg-neutral-900 border-none'>
          <CardContent>
            <div className='flex flex-col gap-4'>
              <p className='text-sm text-muted-foreground mb-2'>
                Manage your SMS notification preferences for each organization.
              </p>
              <div className='flex flex-col gap-8'>
                {notifications
                  .filter((smsOptIn) => !smsOptIn.isVently)
                  .map((smsOptIn) => (
                    <div key={smsOptIn.organizationId}>
                      <div className='flex w-full  gap-4'>
                        <div className='flex items-center gap-2 w-[200px]'>
                          <span className='text-sm select-none font-medium'>
                            {smsOptIn.organizationName}
                          </span>
                        </div>
                        <Select
                          disabled={!ventlySmsOptIn}
                          value={smsOptIn.smsOptIn ? 'enabled' : 'disabled'}
                          onValueChange={(value) =>
                            handleSmsOptInChange(smsOptIn, value)
                          }>
                          <SelectTrigger className='w-full'>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value='enabled'>
                              Allow SMS messages from this host
                            </SelectItem>
                            <SelectItem value='disabled'>
                              Do not allow SMS messages from this host
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
        )}
      </div>
    </div>
  );
}
