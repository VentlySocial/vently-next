'use client';

import { Card } from '@/components/ui/card';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { EventDTO } from '@/dal/dto/event.dto';
import { SemiRtf } from '@/components/semi-rtf';
import { ConsumerEventCard } from '@/app/_components/consumer-event-card';
import { VentlyImage } from '@/components/vently-image';
import { followOrganization } from '../_actions/organization-actions';
import { PostFollowPrompt } from './post-follow-prompt';
import { useState } from 'react';
import { VentlyButton } from '@/components/vently-button';
import Link from 'next/link';

export function OrganizationCoverImageContainer({
  organization,
}: {
  organization: OrganizationDTO;
}) {
  return (
    <div className='w-full relative aspect-[5/1] overflow-hidden bg-purple-500'>
      {organization.cover_image_id && (
        <VentlyImage
          id={organization.cover_image_id}
          fill
          className='object-cover'
        />
      )}
      <div className='absolute inset-0 bg-gradient-to-b from-transparent to-neutral-900' />
    </div>
  );
}

export default function OrganizationPageContainer({
  organization,
  events,
  attendeeCount,
  isFollowing,
}: {
  organization: OrganizationDTO;
  events: EventDTO[];
  attendeeCount: number;
  isFollowing: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <main className='container mx-auto w-full px-12 py-10'>
      <div className='flex flex-col gap-10'>
        <Card className='w-full rounded-3xl bg-card text-card-foreground overflow-hidden py-0 border-none bg-neutral-900'>
          <OrganizationCoverImageContainer organization={organization} />

          <div className='p-6 md:p-12'>
            <div className='flex flex-col md:flex-row gap-6 items-justify px-6'>
              <div className='flex-shrink-0'>
                <div className='w-[128px] h-[128px] relative rounded-full bg-neutral-600 flex items-center justify-center'>
                  {organization.logo_url && (
                    <VentlyImage
                      id={organization.logo_url}
                      fill
                      keepAspectRatio={true}
                      width={128}
                      height={128}
                      className='rounded-full'
                    />
                  )}
                </div>
              </div>
              <div className='flex-1 align-center'>
                <h1 className='text-4xl font-extrabold text-card-foreground'>
                  {organization.name}
                </h1>
                <div className='flex flex-col gap-2 text-sm leading-relaxed'>
                  <SemiRtf value={organization.bio ?? ''} />
                </div>
                <div className='mt-6'>
                  <VentlyButton disabled={isFollowing} onClick={() => {
                    followOrganization(organization.id!).then((isNewAttendee) => {
                      if (isNewAttendee) {
                        setIsOpen(true);
                      }
                    });
                  }}>{isFollowing ? 'Following' : 'Follow'}</VentlyButton>
                </div>
              </div>
              <div className='flex-end flex-shrink-0 gap-8'>
                <div className='flex flex-col md:flex-row justify-between items-start gap-8'>
                  <div className='flex gap-12'>
                    <div>
                      <p className='text-sm'>Events</p>
                      <p className='text-2xl font-semibold'>{events.length}</p>
                    </div>
                    <div>
                      <p className='text-sm'>Followers</p>
                      <p className='text-2xl font-semibold'>{attendeeCount}</p>
                    </div>
                  </div>
                </div>
                
              </div>
            </div>
          </div>
        </Card>

        <PostFollowPrompt organizationId={organization.id!} isOpen={isOpen} onSaved={() => setIsOpen(false)} />

        <section className='flex flex-col gap-8'>
          <h2 className='text-2xl font-semibold'>Upcoming Events</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
            {events
              .filter((e) => e.event_times.start_date >= new Date())
              .map((event, index) => (
                <Link href={`/e/${event.id}`} key={index}><ConsumerEventCard key={index} evt={event} /></Link>
              ))}
          </div>
          <h2 className='text-2xl font-semibold'>Past Events</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
            {events
              .filter((e) => e.event_times.start_date < new Date())
              .map((event, index) => (
                <Link href={`/e/${event.id}`} key={index}><ConsumerEventCard key={index} evt={event} /></Link>
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}
