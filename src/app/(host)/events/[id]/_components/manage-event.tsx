'use client';

import {
  UnderlinedTabs,
  UnderlinedTabsTrigger,
  UnderlinedTabsList,
  UnderlinedTabsContent,
} from '@/components/underlined-tabs';
import { ArrowLeftCircleIcon, QrCode } from 'lucide-react';
import { EventActionButtons } from './event-action-buttons';
import EventDetailsTab from './event-details/event-details-tab';
import { useState } from 'react';
import { EventDTO, EventStatus } from '@/dal/dto/event.dto';
import Link from 'next/link';
import { PublishedDialog } from './published';
import { publishEvent } from '../_actions/event-actions';
import { Hint } from '@/components/hint';
import { useSearchParams } from 'next/navigation';
import AttendeesTab from './attendees/attendees-tab';
import { AttendeeTickets } from '../page';
import { VentlyButton } from '@/components/vently-button';
import { TransactionInfo } from '../page';
import FinancialTab from './financial/financial-tab';

export function ManageEvent({
  evt,
  attendeeData,
  transactions,
  canSellTickets,
  ticketingEnabled,
}: {
  evt: EventDTO;
  attendeeData: AttendeeTickets[];
  transactions: TransactionInfo[];
  canSellTickets: boolean;
  ticketingEnabled: boolean;
}) {
  const [isDraft, setIsDraft] = useState(evt.status === EventStatus.DRAFT);
  const searchParams = useSearchParams();
  const [isPublishedOpen, setIsPublishedOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('details');
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const justCreated = searchParams.get('justCreated') === 'true';
  const [attData, setAttData] = useState(attendeeData);

  const onPublish = async () => {
    const success = await publishEvent(evt.id!);
    if (success) {
      setIsDraft(false);
      setIsPublishedOpen(true);
    }
  };

  const onCheckedIn = (ticketId: string) => {
    for (const att of attData) {
      for (const tier of att.tiers) {
        for (const ticket of tier.tickets) {
          if (ticket.id === ticketId) {
            ticket.is_checked_in = true;
          }
        }
      }
    }
    setAttData(attData);
  };

  return (
    <div className='w-full max-w-[1232px] space-y-2'>
      <UnderlinedTabs
        defaultValue='details'
        value={selectedTab}
        onValueChange={setSelectedTab}>
        <div className='flex flex-row justify-between'>
          <UnderlinedTabsList>
            <Link
              href='/events'
              className='inline-flex items-center gap-2 text-neutral-400 hover:text-neutral-100 text-sm font-medium transition-colors mr-8 hover:text-blue-200'
              aria-label='Back to events'>
              <ArrowLeftCircleIcon className='size-8' />
            </Link>
            <UnderlinedTabsTrigger value='details'>
              Details
            </UnderlinedTabsTrigger>
            <UnderlinedTabsTrigger value='attendees'>
              Attendees
            </UnderlinedTabsTrigger>
            <UnderlinedTabsTrigger value='financial'>
              Financial
            </UnderlinedTabsTrigger>
          </UnderlinedTabsList>

          <div className='flex flex-row gap-2 items-center'>
            {selectedTab === 'attendees' && attData.length > 0 && (<>
              <Link href={`/events/${evt.id}/export`} target='_blank' className='flex-end button-outline mr-4'>Export All</Link>
              <VentlyButton
                className='flex-end'
                onClick={() => setQrScannerOpen(true)}>
                <QrCode className='size-4' /> Open QR Scanner
              </VentlyButton></>
              
            )}
            {justCreated && (
              <Hint
                text="Your event won't be live until you publish it."
                direction='right'
              />
            )}
            {selectedTab === 'details' && <EventActionButtons
              showSaveButton={false}
              showPublishButton={isDraft}
              onSave={() => {}}
              onPublish={onPublish}
            />}
          </div>
        </div>
        <UnderlinedTabsContent value='details'>
          <div className='flex flex-col gap-[12px]'>
            <EventDetailsTab evt={evt} canSellTickets={canSellTickets} ticketingEnabled={ticketingEnabled} />
          </div>
        </UnderlinedTabsContent>
        <UnderlinedTabsContent value='attendees'>
            <div className='flex flex-col gap-[12px]'>
              <AttendeesTab
                initialAttendeeData={attData}
                event_id={evt.id!}
                qrScannerOpen={qrScannerOpen}
                setQrScannerOpen={setQrScannerOpen}
                onCheckedIn={onCheckedIn}
              />
            </div>
          </UnderlinedTabsContent>
          <UnderlinedTabsContent value='financial'>
            <div className='flex flex-col gap-[12px]'>
              <FinancialTab transactions={transactions} />
            </div>
          </UnderlinedTabsContent>
      </UnderlinedTabs>
      <PublishedDialog
        open={isPublishedOpen}
        onOpenChange={setIsPublishedOpen}
      />
    </div>
  );
}
