import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vently",
  description: "Vently is a platform for managing events and communities.",
  icons: {
    icon: "/fav.ico",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Vently",
    description: "Vently is a platform for managing events and communities.",
    images: "/logo.png",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vently",
    description: "Vently is a platform for managing events and communities.",
    images: "/logo.png",
  },
  metadataBase: new URL("https://www.vently.com"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
