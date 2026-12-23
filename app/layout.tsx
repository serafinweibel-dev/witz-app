import type { Metadata, Viewport } from 'next';
import './globals.css';
import { OG_BASE, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'WitzBoard – Witze, Flachwitze und witzige Weisheiten',
    template: '%s | WitzBoard',
  },
  description:
    'WitzBoard ist eine Sammlung von über 800 Witzen aus der Schweiz: Flachwitze, Wortspiele, schwarzer Humor, scharfe Konter und witzige Weisheiten. Lesen, bewerten, teilen und eigene Witze einreichen.',
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    ...OG_BASE,
    type: 'website',
    url: '/',
    title: 'WitzBoard – Witze, Flachwitze und witzige Weisheiten',
    description:
      'Über 800 Witze aus der Schweiz: lesen, bewerten, teilen und eigene einreichen.',
  },
  twitter: { card: 'summary' },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WitzBoard',
  },
};

export const viewport: Viewport = {
  themeColor: '#161513',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de-CH">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="icon" href="/icon-192.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WitzBoard',
  description: 'Witze bewerten, teilen und optimieren',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WitzBoard',
  },
};

export const viewport: Viewport = {
  themeColor: '#161513',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="icon" href="/icon-192.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
