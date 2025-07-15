import { ConsumerEventNavbar } from './consumer-event-navbar';
import { getSession } from '@/lib/session';
import { Footer } from '@/components/footer';

import { eventService } from '@/dal/services/event-service';
import { userService } from '@/dal/services/user-service';
import { UserDTO } from '@/dal/dto/user.dto';

export default async function ConsumerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  let user: UserDTO | null = null;

  if (session) {
    user = await userService.getUserById(session.userId);
  }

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
    <div className='min-h-screen bg-neutral-950 flex flex-col'>
      <div className='bg-neutral-900 w-full mb-4'>
        <div className='container mx-auto px-6 py-0 mt-2 mb-1 flex flex-col items-center w-full max-w-[1232px] flex-1'>
          <ConsumerEventNavbar
            session={session || undefined}
            genres={genres}
            user={user || undefined}
          />
        </div>
      </div>
      <div className='container mx-auto px-6 py-0 flex mb-12 flex-col items-center w-full max-w-[1232px] flex-1'>
        <main className='bg-neutral-950 w-full flex-1'>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
