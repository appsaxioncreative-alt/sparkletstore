'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import type { Product } from '../lib/types';

export default function BookingFlow({ product }: { product: Product }) {
  const { user } = useAuth();
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const goToReserve = () => router.push(`/products/${product.id}/reserve`);

  return (
    <>
      <button
        onClick={() => (user ? goToReserve() : setAuthOpen(true))}
        disabled={product.stock === 0}
        className="w-full rounded-full bg-ink py-3.5 text-[11px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {product.stock === 0 ? 'Out of stock' : 'Reserve this item'}
      </button>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onSuccess={goToReserve} />
    </>
  );
}