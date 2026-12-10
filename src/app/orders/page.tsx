'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { getBookingsForUser } from '../../lib/store';
import type { Booking, BookingStatus } from '../../lib/types';

const card = 'rounded-[2.5rem] border border-line bg-white/40';
const pill = 'block rounded-full py-3.5 text-center text-[11px] uppercase tracking-[0.16em]';

function statusColor(status: BookingStatus) {
  switch (status) {
    case 'confirmed':
      return 'bg-accent-dark';
    case 'cancelled':
      return 'bg-red-700';
    default:
      return 'bg-muted';
  }
}

function statusLabel(status: BookingStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setOrders(null);
    setError(null);
    getBookingsForUser(user.uid)
      .then(setOrders)
      .catch(() => setError('Could not load your orders. Please try again.'));
  }, [user]);

  let content;

  if (authLoading) {
    content = (
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 w-full animate-pulse rounded-[2rem] bg-surface" />
        ))}
      </div>
    );
  } else if (!user) {
    content = (
      <div className={`${card} animate-rise-in p-8 text-center sm:p-12`}>
        <h1 className="font-display text-3xl">My orders</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Sign in to see your reservations and order history.
        </p>
        <Link href="/" className={`${pill} mt-8 bg-ink text-white transition-colors hover:bg-primary`}>
          Back home
        </Link>
      </div>
    );
  } else {
    content = (
      <>
        <header className="animate-fade-in px-2">
          <h1 className="font-display text-4xl">My orders</h1>
          <p className="mt-2 text-sm text-muted">
            Everything you&apos;ve reserved with us, in one place.
          </p>
        </header>

        {error && (
          <div className={`${card} mt-8 p-6 text-center`}>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {!error && orders === null && (
          <div className="mt-8 space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 w-full animate-pulse rounded-[2rem] bg-surface" />
            ))}
          </div>
        )}

        {!error && orders !== null && orders.length === 0 && (
          <div className={`${card} animate-rise-in mt-8 p-8 text-center sm:p-12`}>
            <p className="text-sm text-muted">You haven&apos;t reserved anything yet.</p>
            <Link
              href="/products"
              className={`${pill} mt-6 bg-ink text-white transition-colors hover:bg-primary`}
            >
              Browse the shop
            </Link>
          </div>
        )}

        {!error && orders !== null && orders.length > 0 && (
          <ul className="mt-8 space-y-4">
            {orders.map((order, i) => (
              <li
                key={order.id}
                className="animate-rise-in rounded-[2rem] border border-line bg-white/40 p-6 transition-shadow hover:shadow-md sm:p-7"
                style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-display text-xl">{order.productName}</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(order.createdAt)}</p>
                    <p className="mt-3 max-w-sm text-xs leading-5 text-muted">{order.address}</p>
                  </div>

                  <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col sm:items-end">
                    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${statusColor(order.status)}`} />
                      <span className="text-xs text-ink">{statusLabel(order.status)}</span>
                    </span>
                    <span className="rounded-full bg-[#EFE6D2] px-3.5 py-1.5 text-xs tracking-widest">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-5 py-10 text-ink">
      <div className="mx-auto max-w-2xl">{content}</div>
    </main>
  );
}