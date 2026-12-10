'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function Confirmation() {
  const bookingId = useSearchParams().get('booking');

  return (
    <div className="animate-rise-in mx-auto max-w-lg rounded-[2.5rem] border border-line bg-white/40 p-6 text-center sm:p-10">
      <h1 className="font-display text-3xl">{bookingId ? 'Request received' : 'No booking found'}</h1>
      {bookingId && (
        <>
          <p className="mt-2 text-sm text-muted">We&apos;ll call you back shortly to confirm your order.</p>
          <p className="mt-6 text-xs text-muted">Your booking ID</p>
          <p className="mt-2 inline-block rounded-full bg-[#EFE6D2] px-6 py-2 text-2xl tracking-widest">
            {bookingId.slice(0, 8).toUpperCase()}
          </p>
        </>
      )}
      <Link
        href="/orders"
        className="mt-8 block rounded-full bg-ink py-3.5 text-[11px] uppercase tracking-[0.16em] text-white"
      >
        View my orders
      </Link>
    </div>
  );
}

export default function ConfirmedPage() {
  return (
    <main className="min-h-screen bg-paper px-5 py-10 text-ink">
      <Suspense>
        <Confirmation />
      </Suspense>
    </main>
  );
}