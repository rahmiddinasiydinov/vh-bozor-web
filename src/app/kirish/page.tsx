import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginPanel } from './LoginPanel';

export const metadata: Metadata = { title: 'Kirish', robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-[400px] flex-col justify-center px-5 pt-10" data-app>
      <Suspense fallback={null}>
        <LoginPanel />
      </Suspense>
    </div>
  );
}
