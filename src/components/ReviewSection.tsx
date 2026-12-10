'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase'; // <-- adjust to your actual firebase init file
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string; // ISO string, derived from Firestore Timestamp
};

const card = 'rounded-[2.5rem] border border-line bg-white/40';
const field =
  'w-full border border-line bg-white/70 px-5 py-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-primary focus:outline-none';

function StarRow({
  value,
  size = 16,
  interactive = false,
  onChange,
}: {
  value: number;
  size?: number;
  interactive?: boolean;
  onChange?: (v: number) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value;

  return (
    <div className="flex items-center gap-0.5" onMouseLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onMouseEnter={() => interactive && setHover(i)}
          onClick={() => interactive && onChange?.(i)}
          className={interactive ? 'cursor-pointer p-0.5' : 'cursor-default'}
          aria-label={interactive ? `Rate ${i} star${i > 1 ? 's' : ''}` : undefined}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={i <= display ? 'var(--gold)' : 'none'}
            stroke={i <= display ? 'var(--gold)' : 'var(--line)'}
            strokeWidth="1.5"
            className="transition-transform duration-150"
            style={interactive && hover === i ? { transform: 'scale(1.2)' } : undefined}
          >
            <path
              d="M12 2.5l2.9 6.1 6.6.6-5 4.5 1.5 6.6L12 16.9l-5.9 3.4 1.5-6.6-5-4.5 6.6-.6L12 2.5z"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ))}
    </div>
  );
}

function initials(name?: string | null) {
  if (!name || !name.trim()) return '?';
  return name
    .trim()
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ReviewSection({ productId }: { productId: string }) {
  const { user } = useAuth();
  const isLoggedIn = Boolean(user);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live-subscribe to this product's reviews in Firestore
  useEffect(() => {
    setLoading(true);
    const reviewsRef = collection(db, 'products', productId, 'reviews');
    const q = query(reviewsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: Review[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          const createdAt = data.createdAt as Timestamp | null;
          return {
            id: doc.id,
            name: data.name ?? 'Anonymous',
            rating: data.rating ?? 0,
            comment: data.comment ?? '',
            date: createdAt ? createdAt.toDate().toISOString() : new Date().toISOString(),
          };
        });
        setReviews(docs);
        setLoading(false);
      },
      (err) => {
        console.error('Failed to load reviews:', err);
        setError('Could not load reviews right now.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [productId]);

  const average = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  // counts[0] = number of 5★ reviews ... counts[4] = number of 1★ reviews
  const breakdown = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      const idx = 5 - Math.min(5, Math.max(1, r.rating));
      counts[idx] += 1;
    });
    return counts;
  }, [reviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0 || comment.trim().length === 0) return;
    if (!isLoggedIn && name.trim().length === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      const reviewsRef = collection(db, 'products', productId, 'reviews');
      await addDoc(reviewsRef, {
        rating,
        comment: comment.trim(),
        name: isLoggedIn ? user?.displayName?.trim() || 'You' : name.trim() || 'You',
        userId: isLoggedIn ? user?.uid ?? null : null,
        createdAt: serverTimestamp(),
      });

      setRating(0);
      setComment('');
      setName('');
      setJustSubmitted(true);
      window.setTimeout(() => setJustSubmitted(false), 2400);
    } catch (err) {
      console.error('Failed to submit review:', err);
      setError('Something went wrong submitting your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    !submitting &&
    rating > 0 &&
    comment.trim().length > 0 &&
    (isLoggedIn || name.trim().length > 0);

  return (
    <section aria-labelledby="reviews-heading">
      <div className="px-2">
        <h2 id="reviews-heading" className="font-display text-3xl text-ink sm:text-4xl">
          Feedback &amp; ratings
        </h2>
        <p className="mt-2 text-sm text-muted">What others think, and a place to share your own.</p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
        {/* Left column: summary + form */}
        <div className="space-y-6">
          {/* Summary card */}
          <div className={`${card} p-6 sm:p-8`}>
            <div className="flex items-center gap-5">
              <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full bg-[#EFE6D2]">
                <span className="font-display text-4xl leading-none text-ink">
                  {average.toFixed(1)}
                </span>
                <span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted">of 5</span>
              </div>
              <div>
                <StarRow value={Math.round(average)} size={16} />
                <p className="mt-2 text-sm text-muted">
                  Based on {reviews.length} review{reviews.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              {[5, 4, 3, 2, 1].map((star, i) => {
                const count = breakdown[i];
                const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs text-muted">
                    <span className="w-6 text-right">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFE6D2]/70">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form card */}
          <div className={`${card} p-6 sm:p-8`}>
            <h3 className="font-display text-xl text-ink">
              {isLoggedIn ? `Reviewing as ${user?.displayName || 'you'}` : 'Write a review'}
            </h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <StarRow value={rating} interactive size={26} onChange={setRating} />

              {!isLoggedIn && (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                  className={`${field} rounded-full`}
                />
              )}

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you think of this item?"
                rows={4}
                className={`${field} resize-none rounded-3xl`}
              />

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full rounded-full bg-ink py-3.5 text-[11px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? 'Submitting…' : 'Submit review'}
              </button>

              {justSubmitted && (
                <p className="animate-fade-in text-center text-sm text-accent-dark">
                  Thanks, your review has been posted.
                </p>
              )}
              {error && <p className="text-center text-sm text-red-700">{error}</p>}
            </form>
          </div>
        </div>

        {/* Right column: review list */}
        <div className="space-y-4">
          {loading && (
            <>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 w-full animate-pulse rounded-[2rem] bg-white/50" />
              ))}
            </>
          )}

          {!loading && reviews.length === 0 && (
            <div className={`${card} p-8 text-center sm:p-12`}>
              <p className="font-display text-2xl text-ink">No reviews yet</p>
              <p className="mt-2 text-sm text-muted">Be the first to review this item.</p>
            </div>
          )}

          {!loading &&
            reviews.map((r, i) => (
              <article
                key={r.id}
                className="animate-rise-in rounded-[2rem] border border-line bg-white/40 p-6 transition-shadow hover:shadow-md"
                style={{ animationDelay: `${Math.min(i, 4) * 60}ms` }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFE6D2] text-sm text-ink">
                    {initials(r.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="text-sm text-ink">{r.name}</span>
                      <span className="rounded-full border border-line bg-white/70 px-3 py-1 text-[11px] text-muted">
                        {formatDate(r.date)}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <StarRow value={r.rating} size={14} />
                    </div>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">{r.comment}</p>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}