import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { GoogleAnalytics } from '@next/third-parties/google';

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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#000000',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' className='dark' suppressHydrationWarning>
      {process.env.NODE_ENV === 'production' && (
        <GoogleAnalytics gaId='G-DWCCDPDSSL' />
      )}
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        {children}
      </body>
    </html>
  );
}
