import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { getContent } from '@content/index';
import { SITE } from '@content/site';
import { Boot } from '@/components/Boot';
import { Footer } from '@/components/Footer';
import { Glint } from '@/components/Glint';
import { Header } from '@/components/Header';
import { RouteFocus } from '@/components/RouteFocus';
import { StageCanvas } from '@/components/StageCanvas';
import { geologica } from './fonts';
import { OG } from './paylasim';
import '@/styles/global.css';
import '@/styles/scenes.css';
import '@/styles/parts.css';
import '@/styles/pages.css';
import '@/styles/print.css';

const content = getContent();

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: content.meta.title, template: content.meta.titleTemplate },
  description: content.meta.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  robots: SITE.indexable ? undefined : { index: false, follow: false },
  // Başlık ve açıklama yazılmaz ki her sayfa kendi başlığıyla paylaşılsın
  openGraph: {
    ...OG,
    images: [{ url: '/og/ana-sayfa.jpg', width: 1200, height: 630, alt: content.meta.ogAlt }],
  },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '48x48' },
    ],
    apple: '/apple-touch-icon.png',
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={SITE.lang} className={geologica.variable} suppressHydrationWarning>
      <head>
        <Boot />
      </head>
      <body>
        <a className="skip" href="#icerik">
          {content.common.skip}
        </a>
        <StageCanvas />
        <Header name={SITE.name} common={content.common} contactHref="/iletisim/" />
        <main id="icerik" tabIndex={-1}>
          {children}
        </main>
        <Footer content={content} />
        <RouteFocus />
        <Glint />
      </body>
    </html>
  );
}
