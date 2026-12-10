'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import { createBooking, getProductById } from '../../../../lib/store';
import AuthModal from '../../../../components/AuthModal';
import type { Product } from '../../../../lib/types';

const field =
  'w-full border border-line bg-white/70 px-5 py-3 text-sm focus:border-primary focus:outline-none';
const pill = 'rounded-full py-3.5 text-center text-[11px] uppercase tracking-[0.16em]';

export default function ReservePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, profile, loading: authLoading, saveProfile } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Once phone + address are saved on the profile, never ask for them again.
  const hasSavedDetails = Boolean(profile?.phone && profile?.address);

  useEffect(() => {
    getProductById(id)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id]);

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
    if (!user || !product) return;
    setError(null);

    const finalPhone = hasSavedDetails ? profile!.phone! : phone.trim();
    const finalAddress = hasSavedDetails ? profile!.address! : address.trim();
    const finalLat = hasSavedDetails ? profile!.latitude ?? null : coords?.lat ?? null;
    const finalLng = hasSavedDetails ? profile!.longitude ?? null : coords?.lng ?? null;

    if (!finalPhone || !finalAddress) {
      setError('Please add both a phone number and a delivery location.');
      return;
    }

    setSubmitting(true);
    try {
      const bookingId = await createBooking({
        userId: user.uid,
        productId: product.id,
        productName: product.name,
        phone: finalPhone,
        address: finalAddress,
        latitude: finalLat,
        longitude: finalLng,
      });

      // First time only: remember these details on the profile for next time.
      if (!hasSavedDetails) {
        try {
          await saveProfile({
            phone: finalPhone,
            address: finalAddress,
            latitude: finalLat,
            longitude: finalLng,
          });
        } catch {
          // The booking already succeeded; failing to save the profile is non-fatal.
        }
      }

      // replace, so Back doesn't return to the form and book twice
      router.replace(`/products/${product.id}/reserve/confirmed?booking=${bookingId}`);
    } catch {
      setError('Something went wrong saving your request. Please try again.');
      setSubmitting(false);
    }
  }

  let content;
  if (loading || authLoading) {
    content = <p className="text-sm text-muted">Loading…</p>;
  } else if (!product || product.stock === 0) {
    content = (
      <>
        <p className="text-sm">This item isn&apos;t available to reserve.</p>
        <Link href="/products" className={`${pill} mt-5 block bg-ink text-white`}>
          Back to shop
        </Link>
      </>
    );
  } else if (!user) {
    content = (
      <>
        <p className="text-sm">Sign in to reserve {product.name}.</p>
        <button onClick={() => setAuthOpen(true)} className={`${pill} mt-5 w-full bg-ink text-white`}>
          Sign in
        </button>
      </>
    );
  } else {
    content = (
      <>
        <h1 className="font-display text-3xl">Confirm your reservation</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {hasSavedDetails ? 'We\'ll use your saved details.' : 'Leave your number and where to reach you.'} We&apos;ll call you back to finish the order for{' '}
          <span className="text-ink">{product.name}</span>.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {hasSavedDetails ? (
            <div className="rounded-3xl border border-line bg-white/70 p-5 text-sm">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.2em] text-primary-dark">Saved details</p>
                <Link href="/profile" className="text-xs text-muted underline underline-offset-2">
                  Edit in profile
                </Link>
              </div>
              <p className="mt-3">{profile!.phone}</p>
              <p className="mt-1 leading-6 text-muted">{profile!.address}</p>
            </div>
          ) : (
            <>
              <label className="block text-sm">
                Mobile number
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className={`${field} mt-1 rounded-full`}
                  required
                />
              </label>
              <label className="block text-sm">
                Delivery location
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  placeholder="House, street, city"
                  className={`${field} mt-1 rounded-3xl`}
                  required
                />
              </label>
              <button
                type="button"
                onClick={useCurrentLocation}
                className="text-xs text-primary-dark underline underline-offset-2"
              >
                {locating ? 'Locating…' : coords ? 'Location captured ✓' : 'Use my current location'}
              </button>
              <p className="text-xs text-muted">We&apos;ll save these to your profile so you only enter them once.</p>
            </>
          )}

          {error && <p className="text-sm text-red-700">{error}</p>}

          <div className="flex gap-3 pt-2">
            <Link href={`/products/${product.id}`} className={`${pill} flex-1 border border-line`}>
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className={`${pill} flex-1 bg-ink text-white disabled:opacity-60`}>
              {submitting ? 'Saving…' : 'Confirm'}
            </button>
          </div>
        </form>
      </>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-5 py-10 text-ink">
      <div className="animate-rise-in mx-auto max-w-lg rounded-[2.5rem] border border-line bg-white/40 p-6 sm:p-10">
        {content}
      </div>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}