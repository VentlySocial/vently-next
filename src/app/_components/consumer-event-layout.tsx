import { ConsumerEventNavbar } from './consumer-event-navbar';
import { Footer } from '@/components/footer';

import { eventService } from '@/dal/services/event-service';

export default async function ConsumerEventLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const genres = await eventService
    .getAllUpcomingActiveEvents()
    .then(async (events) => {
      const genres = new Set<string>();
      events.forEach((event) => {
        event.music_genres?.forEach((genre) => {
          genres.add(genre);
        });
      });
      return Array.from(genres);
    });

  return (
    <div className='min-h-screen bg-transparent flex flex-col'>
        <div className='bg-transparent w-full mb-4'>
          <div className='px-4 lg:px-6 py-0 mt-2 mb-1 flex flex-col items-center w-full flex-1 justify-between'>
            <ConsumerEventNavbar genres={genres} />
          </div>
        </div>
        <div className='container mx-auto px-6 py-0 flex mb-12 flex-col items-center w-full max-w-[1232px] flex-1'>
          <main className='bg-neutral-950 w-full flex-1'>{children}</main>
        </div>
      <Footer />
    </div>
  );
}
