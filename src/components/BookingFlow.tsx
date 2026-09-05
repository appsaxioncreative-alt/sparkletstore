'use client';

import { useEffect, useState, FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../lib/store';
import AuthModal from './AuthModal';
import type { Product } from '../lib/types';

interface BookingFlowProps {
  product: Product;
}

type Step = 'closed' | 'details' | 'confirmed';

export default function BookingFlow({ product }: BookingFlowProps) {
  const { user, profile } = useAuth();
  const [step, setStep] = useState<Step>('closed');
  const [authOpen, setAuthOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Only render the portal once we're in the browser (avoids SSR mismatch,
  // since document.body doesn't exist on the server).
  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll and remember scroll position whenever a modal step
  // is open, restoring it exactly when the modal closes.
  useEffect(() => {
    if (step === 'details' || step === 'confirmed') {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';

      return () => {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [step]);

  function openFlow() {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    setStep('details');
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 },
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);

    if (!phone.trim() || !address.trim()) {
      setError('Please add both a phone number and a delivery location.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createBooking({
        userId: user.uid,
        productId: product.id,
        productName: product.name,
        phone: phone.trim(),
        address: address.trim(),
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
      });
      setOrderId(id);
      setStep('confirmed');
    } catch (err) {
      setError('Something went wrong saving your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setStep('closed');
    setOrderId(null);
    setPhone('');
    setAddress('');
    setCoords(null);
    setError(null);
  }

  const detailsModal = (
    <div
      className="fixed inset-0 z-[999] flex items-start justify-center overflow-y-auto bg-[#1C2521]/25 px-4 py-10 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-auto w-full max-w-sm rounded-2xl border border-[#DDD8CC] bg-surface p-8 shadow-[0_8px_40px_rgba(28,37,33,0.2)]">
        <h2 className="font-display text-2xl text-ink">Confirm your reservation</h2>
        <p className="mt-1 text-sm text-muted">
          Leave your number and where to reach you. We&apos;ll call you back to
          finish the order for <span className="text-ink">{product.name}</span>.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="phone" className="block text-sm text-ink mb-1">
              Mobile number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-md border border-line px-3 py-2 text-sm bg-paper focus:bg-surface"
              required
            />
          </div>

          <div>
            <label htmlFor="address" className="block text-sm text-ink mb-1">
              Delivery location
            </label>
            <textarea
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              placeholder="House, street, city"
              className="w-full rounded-md border border-line px-3 py-2 text-sm bg-paper focus:bg-surface"
              required
            />
            <button
              type="button"
              onClick={useCurrentLocation}
              className="mt-1.5 text-xs text-primary underline underline-offset-2"
            >
              {locating
                ? 'Locating…'
                : coords
                  ? 'Location captured ✓'
                  : 'Use my current location'}
            </button>
          </div>

          {error && <p className="text-sm text-red-700">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep('closed')}
              className="flex-1 rounded-md border border-line py-2.5 text-sm text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-md bg-primary text-paper py-2.5 text-sm hover:bg-primary-dark transition-colors disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const confirmedModal = (
    <div
      className="fixed inset-0 z-[999] flex items-start justify-center overflow-y-auto bg-[#1C2521]/25 px-4 py-10 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-auto w-full max-w-sm rounded-2xl border border-[#DDD8CC] bg-surface p-8 text-center shadow-[0_8px_40px_rgba(28,37,33,0.2)]">
        <h2 className="font-display text-2xl text-ink">Request received</h2>
        <p className="mt-2 text-sm text-muted">
          Thanks{profile?.name ? `, ${profile.name}` : ''}. We&apos;ll call you back
          on <span className="text-ink">{phone}</span> shortly to confirm your order
          for {product.name}.
        </p>
        {orderId && (
          <p className="mt-3 text-xs text-muted">
            Order reference: <span className="text-ink">{orderId.slice(0, 8).toUpperCase()}</span>
          </p>
        )}
        <button
          onClick={reset}
          className="mt-6 w-full rounded-md bg-ink text-paper py-2.5 text-sm"
        >
          Done
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={openFlow}
        disabled={product.stock === 0}
        className="w-full bg-primary text-paper py-3 text-sm hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {product.stock === 0 ? 'Out of stock' : 'Reserve this item'}
      </button>

      {mounted && step === 'details' && createPortal(detailsModal, document.body)}
      {mounted && step === 'confirmed' && createPortal(confirmedModal, document.body)}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => setStep('details')}
      />
    </>
  );
}