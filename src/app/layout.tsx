import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { AuthProvider } from '@/lib/auth';
import { SITE_URL } from '@/lib/config';
import './globals.css';

const fredoka = Fredoka({ variable: '--font-fredoka', subsets: ['latin'], weight: ['500', '600', '700'] });
const nunito = Nunito({ variable: '--font-nunito', subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vodiy Hayvon Bozor — Farg'ona vodiysi chorva bozori",
    template: '%s · Vodiy Hayvon Bozor',
  },
  description:
    "Andijon, Farg'ona va Namangan bo'ylab buqa, sigir, qo'y, echki va boshqa hayvonlar e'lonlari. E'lon berish bepul.",
  openGraph: { siteName: 'Vodiy Hayvon Bozor', locale: 'uz_UZ', type: 'website', images: ['/logo.jpg'] },
};

export const viewport: Viewport = { themeColor: '#2f8c2d' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="uz" className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
