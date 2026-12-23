import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Geologica } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { TabBar } from '@/components/TabBar';
import { TelegramMiniApp } from '@/components/TelegramMiniApp';
import { AuthProvider } from '@/lib/auth';
import { SITE_URL } from '@/lib/config';
import './globals.css';

const geologica = Geologica({ variable: '--font-geologica', subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vodiy Hayvon Bozor — mol bozori: Andijon, Farg'ona, Namangan",
    template: '%s · Vodiy Hayvon Bozor',
  },
  description:
    "Andijon, Farg'ona va Namangan bo'ylab buqa, sigir, buzoq, qo'y, echki, ot va yem-xashak e'lonlari: narxi, rasmi va sotuvchi raqami. E'lon berish bepul.",
  openGraph: { siteName: 'Vodiy Hayvon Bozor', locale: 'uz_UZ', type: 'website', images: ['/logo.jpg'] },
  twitter: { card: 'summary_large_image', images: ['/logo.jpg'] },
  applicationName: 'Vodiy Hayvon Bozor',
  appleWebApp: { title: 'VHB', capable: true, statusBarStyle: 'default' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Lets the page under the notch; the header pads itself back out with env(safe-area-inset-top).
  viewportFit: 'cover',
  // The Android keyboard shrinks the layout like iOS does, so bottom-pinned buttons stay above it.
  interactiveWidget: 'resizes-content',
  // The header's cream, so the status bar and the page top read as one surface. Light only: no dark theme.
  themeColor: '#fcfcf4',
  colorScheme: 'light',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="uz" className={`${geologica.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <Suspense fallback={null}>
            <TelegramMiniApp />
          </Suspense>
          <Header />
          <main className="main flex-1">{children}</main>
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
          <TabBar />
        </AuthProvider>
      </body>
    </html>
  );
}
