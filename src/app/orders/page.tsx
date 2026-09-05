'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { getBookingsForUser } from '../../lib/store';
import type { Booking, BookingStatus } from '../../lib/types';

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
  const { user } = useAuth();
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

  // Note: this assumes `useAuth()` resolves `user` to `null` once the
  // initial auth check completes (rather than leaving it `undefined`
  // indefinitely). If your AuthContext exposes an explicit loading flag,
  // swap this check for that instead of inferring from `user`.
  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-ink">My orders</h1>
        <p className="mt-3 text-sm text-muted">
          Sign in to see your reservations and order history.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-sm text-primary underline underline-offset-2"
        >
          Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="animate-fade-in font-display text-4xl text-ink">My orders</h1>
      <p className="animate-fade-in mt-2 text-sm text-muted" style={{ animationDelay: '40ms' }}>
        Everything you&apos;ve reserved with us, in one place.
      </p>

      {error && (
        <p className="mt-8 text-sm text-red-700">{error}</p>
      )}

      {!error && orders === null && (
        <div className="mt-10 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 w-full animate-pulse bg-surface" />
          ))}
        </div>
      )}

      {!error && orders !== null && orders.length === 0 && (
        <div className="mt-14 border-t border-line pt-10 text-center">
          <p className="text-sm text-muted">You haven&apos;t reserved anything yet.</p>
          <Link
            href="/products"
            className="mt-4 inline-block text-sm text-primary underline underline-offset-2"
          >
            Browse the shop
          </Link>
        </div>
      )}

      {!error && orders !== null && orders.length > 0 && (
        <div className="mt-10 divide-y divide-line border-t border-line">
          {orders.map((order, i) => (
            <div
              key={order.id}
              className="animate-rise-in flex flex-col gap-3 py-6 sm:flex-row sm:items-start sm:justify-between"
              style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
            >
              <div className="min-w-0">
                <p className="text-ink">{order.productName}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatDate(order.createdAt)} · Order #
                  {order.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted">{order.address}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                <span className={`h-1.5 w-1.5 rounded-full ${statusColor(order.status)}`} />
                <span className="text-xs text-ink">{statusLabel(order.status)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}