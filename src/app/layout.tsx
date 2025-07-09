import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from './_components/navbar';
import { getSession } from '@/lib/session';
import { Footer } from './_components/footer';
import MixpanelInitializer from '@/components/mixpanel-initializer';
import { eventService } from '@/dal/services/event-service';
import { GoogleAnalytics } from '@next/third-parties/google'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Vently :: SF Nightlife Events',
  description: 'Discover the best nightlife events in SF.',
  icons: {
    icon: '/fav.ico',
    shortcut: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'Vently :: SF Nightlife Events',
    description: 'Discover the best nightlife events in SF.',
    images: '/socialmedia.png',
  },
  applicationName: 'Vently',
  twitter: {
    card: 'summary_large_image',
    title: 'Vently :: SF Nightlife Events',
    description: 'Discover the best nightlife events in SF.',
    images: '/socialmedia.png',
  },
  metadataBase: new URL('https://www.vently.com'),
};

export const dynamic = 'force-dynamic'

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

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
    <html lang='en' className='dark'>
      <GoogleAnalytics gaId="G-DWCCDPDSSL" />
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        <div className='min-h-screen bg-neutral-950 flex flex-col'>
          <div className='container mx-auto px-6 py-8 flex flex-col items-center w-full max-w-[1232px] flex-1'>
            <Navbar session={session || undefined} genres={genres} />
            <main className='bg-neutral-950 w-full flex-1'>{children}</main>
          </div>
          <Footer />
        </div>
      </body>
    </html>
  );
}
