
import { eventService } from '@/dal/services/event-service';
import { ConsumerLayoutContainer } from './consumer-layout-container';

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
   <ConsumerLayoutContainer genres={genres}>{children}</ConsumerLayoutContainer>
  );
}
