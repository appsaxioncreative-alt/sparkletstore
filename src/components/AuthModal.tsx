'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/** Same constellation motif as the homepage greeting panel. */
function ConstellationDoodle() {
  const pts = [
    [30, 40], [70, 20], [110, 55], [150, 30], [180, 70], [140, 100], [90, 90], [50, 110],
  ];
  return (
    <svg viewBox="0 0 220 140" fill="none" className="h-full w-full" aria-hidden="true">
      <path
        d="M30 40 Q50 18 70 20 T110 55 T150 30 T180 70 T140 100 T90 90 T50 110"
        stroke="#C9A227"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 3 ? 2.6 : 1.6} fill={i === 3 ? '#E8D28A' : '#C9A227'} />
      ))}
    </svg>
  );
}

export default function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        if (!name.trim()) {
          setError('Please enter your name.');
          setSubmitting(false);
          return;
        }
        await signUp(name.trim(), email, password);
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(readableAuthError(err?.code));
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(next: 'signin' | 'signup') {
    setMode(next);
    setError(null);
  }

  const inputClass =
    'w-full rounded-full border border-[#DDD8CC] bg-white/70 px-5 py-3 text-sm text-[#1C2521] outline-none transition-colors placeholder:text-[#77736A]/60 focus:border-[#C9A227] focus:bg-white';

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#1C2521]/50 px-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      onClick={onClose}
    >
      <div
        className="animate-scale-in relative w-full max-w-sm overflow-hidden rounded-[2.5rem] bg-[#F6F4EF] shadow-[0_30px_80px_-30px_rgba(28,37,33,0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Curved ink header */}
        <div className="relative overflow-hidden bg-[#1C2521] px-8 pb-14 pt-8 text-white">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" />
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full border border-[#C9A227]/25" />
          <div className="pointer-events-none absolute right-5 top-10 h-14 w-24 opacity-60">
            <ConstellationDoodle />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg leading-none text-white/80 transition-colors hover:bg-white/20 hover:text-white"
          >
            ×
          </button>

          <p className="text-[10px] tracking-[0.25em] uppercase text-[#DCC77A]">sparklet</p>
          <h2 id="auth-title" className="mt-2 font-[var(--font-fraunces)] text-2xl">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="mt-1 max-w-[15rem] text-sm leading-6 text-white/60">
            {mode === 'signin'
              ? 'Sign in to book items and leave reviews.'
              : 'A quick account lets us confirm your bookings.'}
          </p>

          {/* Wave into the cream body */}
          <svg
            viewBox="0 0 400 40"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 block h-8 w-full"
            aria-hidden="true"
          >
            <path d="M0,22 C100,44 260,0 400,20 L400,40 L0,40 Z" fill="#F6F4EF" />
          </svg>
        </div>

        <div className="px-8 pb-8 pt-4">
          {/* Pill segmented toggle */}
          <div className="mb-6 grid grid-cols-2 rounded-full bg-[#EBE7DE] p-1 text-[11px] tracking-[0.14em] uppercase">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`rounded-full py-2.5 transition-all duration-300 ${
                  mode === m
                    ? 'bg-white text-[#1C2521] shadow-sm'
                    : 'text-[#77736A] hover:text-[#1C2521]'
                }`}
              >
                {m === 'signin' ? 'Sign in' : 'Join'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="animate-rise-in">
                <label htmlFor="name" className="mb-1.5 ml-4 block text-xs text-[#77736A]">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 ml-4 block text-xs text-[#77736A]">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 ml-4 block text-xs text-[#77736A]">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                className={inputClass}
                required
              />
            </div>

            {error && (
              <p className="animate-fade-in rounded-2xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group mt-2 flex w-full items-center justify-between rounded-full bg-[#1C2521] py-2 pl-6 pr-2 text-[12px] tracking-[0.16em] uppercase text-white transition-colors hover:bg-[#C9A227] disabled:opacity-60"
            >
              {submitting
                ? 'Please wait…'
                : mode === 'signin'
                  ? 'Sign in'
                  : 'Create account'}
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-white/20">
                →
              </span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#77736A]">
            {mode === 'signin' ? 'New here? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
              className="text-[#9A7414] underline decoration-[#C9A227] underline-offset-4"
            >
              {mode === 'signin' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function readableAuthError(code?: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try signing in instead.';
    case 'auth/invalid-email':
      return 'That email address doesn\u2019t look right.';
    case 'auth/weak-password':
      return 'Use a password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    default:
      return 'Something went wrong. Please try again.';
  }
}