import { Metadata } from 'next';
import { adLandingPageService } from '@/dal/services/ad-landing-page-service';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  // Check if this is a rewritten /a/{path} request
  // Next.js does not expose the original path directly, but we can use searchParams or headers if set by middleware
  // We'll use searchParams['a_path'] if present (set by middleware)
  const aPath = (await searchParams)?.path;
  if (aPath) {
    let path = '';
    if (Array.isArray(aPath)) {
      if (aPath.length > 0) {
        path = aPath[0];
      }
    } else {
      path = aPath;
    }
    if (path.length > 0) {
      const landing = await adLandingPageService.findByPath(path);
      if (landing) {
        return {
          title: landing.title,
          description: landing.description,
        };
      }
    }
  }
  // Default metadata
  return {
    title: 'Vently',
    description: 'Discover and attend the best events with Vently.',
    keywords:
      'events, nightlife, sf, san francisco, sf events, sf nightlife, sf events, sf nightlife',
  };
}

import { eventService } from '@/dal/services/event-service';
import { ConsumerEventsGrid } from './_components/consumer-events-grid';
import ConsumerEventLayout from './_components/consumer-event-layout';
import { SessionProvider } from '@/components/session-provider';
import { getSession } from '@/lib/session/web-session';
import { userService } from '@/dal/services/user-service';

export default async function HomePage() {
  const session = await getSession();
  const user = session ? await userService.getUserById(session.userId) : null;
  const events = await eventService.getAllUpcomingActiveEvents();
  return (
    <SessionProvider initialSession={session} initialUser={user}>
      <ConsumerEventLayout>
        <div className='flex flex-col gap-6 items-center md:items-start'>
          <h1 className='text-2xl py-6'>
            <span className='font-bold'>Discover</span>{' '}
            <span className='text-muted-foreground'>
              the best nightlife events in SF
            </span>
          </h1>
          <ConsumerEventsGrid events={events} />
        </div>
      </ConsumerEventLayout>
    </SessionProvider>
  );
}
