'use client';

import { useRef, useState, FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import type { User } from 'firebase/auth';
import { useAuth } from '../../context/AuthContext';
import { uploadImage } from '../../lib/cloudinary';
import AuthModal from '../../components/AuthModal';
import type { UserProfile } from '../../lib/types';

const field =
  'w-full border border-line bg-white/70 px-5 py-3 text-sm focus:border-primary focus:outline-none';
const pill = 'block rounded-full py-3.5 text-center text-[11px] uppercase tracking-[0.16em]';

function ProfileForm({ user, profile }: { user: User; profile: UserProfile | null }) {
  const { saveProfile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile?.name ?? user.displayName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [address, setAddress] = useState(profile?.address ?? '');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    profile?.latitude != null && profile?.longitude != null
      ? { lat: profile.latitude, lng: profile.longitude }
      : null,
  );
  const [photoURL, setPhotoURL] = useState<string | undefined>(profile?.photoURL || undefined);
  const [locating, setLocating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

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

  // Photo is optional: it uploads right away and is saved with the profile.
  async function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setSaved(false);
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPhotoURL(url);
      await saveProfile({ photoURL: url });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto() {
    setError(null);
    setSaved(false);
    try {
      setPhotoURL(undefined);
      await saveProfile({ photoURL: '' });
    } catch {
      setError('Could not remove your photo. Please try again.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (!name.trim()) return setError('Please enter your name.');
    if (!/^\+?[0-9\s-]{10,15}$/.test(cleanPhone)) {
      return setError('Please enter a valid mobile number.');
    }
    if (!cleanAddress) return setError('Please add your address.');

    setSaving(true);
    try {
      await saveProfile({
        name: name.trim(),
        phone: cleanPhone,
        address: cleanAddress,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
      });
      setSaved(true);
    } catch {
      setError('Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const incomplete = !profile?.phone || !profile?.address;
  return (
    <>
      <h1 className="font-display text-3xl">My profile</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Save your mobile number and address once. We&apos;ll use them every time you reserve.
      </p>

      {incomplete && (
        <p className="mt-4 rounded-2xl border border-primary/40 bg-[#EFE6D2] px-4 py-3 text-xs leading-5">
          Add your mobile number and address to finish setting up your profile.
        </p>
      )}

      {/* Photo (optional) */}
      <div className="mt-8 flex items-center gap-5">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-primary">
          {photoURL ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoURL} alt="Profile photo" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-3xl text-white">
              {(name || user.email || '?').charAt(0).toUpperCase()}
            </span>
          )}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-[10px] text-white">
              …
            </span>
          )}
        </div>

        <div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="rounded-full border border-line px-5 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors hover:border-primary disabled:opacity-60"
          >
            {uploading ? 'Uploading…' : photoURL ? 'Change photo' : 'Add photo'}
          </button>
          {photoURL && !uploading && (
            <button
              type="button"
              onClick={removePhoto}
              className="ml-3 text-xs text-muted underline underline-offset-2"
            >
              Remove
            </button>
          )}
          <p className="mt-2 text-xs text-muted">Optional · max 5 MB</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${field} mt-1 rounded-full`}
            required
          />
        </label>

        <label className="block text-sm">
          Email
          <input
            value={user.email ?? ''}
            readOnly
            className={`${field} mt-1 rounded-full text-muted`}
          />
        </label>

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
          Address
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={3}
            placeholder="House, street, city, PIN"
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

        {error && <p className="text-sm text-red-700">{error}</p>}
        {saved && <p className="text-sm text-accent-dark">Profile saved ✓</p>}

        <button
          type="submit"
          disabled={saving || uploading}
          className={`${pill} w-full bg-ink text-white transition-colors hover:bg-primary disabled:opacity-60`}
        >
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </form>

      <Link href="/orders" className={`${pill} mt-3 border border-line`}>
        View my orders
      </Link>
    </>
  );
}

export default function ProfilePage() {
  const { user, profile, loading: authLoading } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  let content;
  if (authLoading) {
    content = <div className="h-64 w-full animate-pulse rounded-[2rem] bg-surface" />;
  } else if (!user) {
    content = (
      <>
        <h1 className="font-display text-3xl">My profile</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Sign in to view and edit your profile.</p>
        <button
          onClick={() => setAuthOpen(true)}
          className={`${pill} mt-6 w-full bg-ink text-white transition-colors hover:bg-primary`}
        >
          Sign in
        </button>
      </>
    );
  } else {
    // key resets the form if a different account signs in
    content = <ProfileForm key={user.uid} user={user} profile={profile} />;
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
