'use client';
import { useState } from 'react';
import { API_URL } from '@/lib/config';
import type { Me } from '@/lib/types';

/** The user's Telegram profile photo; their initial when there is none or it is hidden. */
export function Avatar({ user, className }: { user: Me['user']; className: string }) {
  const [failed, setFailed] = useState(false);
  const initial = (user.firstName ?? user.username ?? '?').slice(0, 1).toUpperCase();
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden bg-grass-600 font-bold text-white ${className}`}>
      {initial}
      {user.photoUrl && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${API_URL}${user.photoUrl}`}
          alt=""
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
