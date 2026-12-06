import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vodiy Hayvon Bozor',
    short_name: 'VHB',
    description: "Farg'ona vodiysi chorva e'lonlari: buqa, sigir, qo'y, echki va boshqa hayvonlar.",
    lang: 'uz',
    start_url: '/',
    display: 'standalone',
    background_color: '#fffaf1',
    theme_color: '#fffaf1',
    icons: [
      { src: '/icon.png', sizes: '64x64', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/logo.jpg', sizes: '512x512', type: 'image/jpeg' },
    ],
  };
}
