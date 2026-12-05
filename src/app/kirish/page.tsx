import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginPanel } from './LoginPanel';

export const metadata: Metadata = { title: 'Kirish', robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 pt-12">
      <Suspense fallback={null}>
        <LoginPanel />
      </Suspense>
    </div>
  );
}
