"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../lib/firebase"; // adjust to your actual firebase init file
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

type ShopReview = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string; // ISO string
};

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
          className={interactive ? "cursor-pointer" : "cursor-default"}
          aria-label={interactive ? `Rate ${i} star${i > 1 ? "s" : ""}` : undefined}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={i <= display ? "#C9A227" : "none"}
            stroke={i <= display ? "#C9A227" : "#DDD8CC"}
            strokeWidth="1.5"
            className="transition-transform duration-150"
            style={interactive && hover === i ? { transform: "scale(1.15)" } : undefined}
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
  if (!name || !name.trim()) return "?";
  return name
    .trim()
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Shop-wide rating & comments section — rates the store as a whole,
 * not any single product. Meant to sit at the bottom of the homepage,
 * above the footer.
 */
export default function ShopRatingSection() {
  const { user } = useAuth();
  const isLoggedIn = Boolean(user);

  const [reviews, setReviews] = useState<ShopReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live-subscribe to shop-wide reviews (separate top-level collection,
  // not scoped to any product).
  useEffect(() => {
    setLoading(true);
    const reviewsRef = collection(db, "shopReviews");
    const q = query(reviewsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: ShopReview[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          const createdAt = data.createdAt as Timestamp | null;
          return {
            id: doc.id,
            name: data.name ?? "Anonymous",
            rating: data.rating ?? 0,
            comment: data.comment ?? "",
            date: createdAt ? createdAt.toDate().toISOString() : new Date().toISOString(),
          };
        });
        setReviews(docs);
        setLoading(false);
      },
      (err) => {
        console.error("Failed to load shop reviews:", err);
        setError("Could not load reviews right now.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const average = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const breakdown = useMemo(() => {
    const counts = [0, 0, 0, 0, 0]; // counts[0] = 5★ ... counts[4] = 1★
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
      const reviewsRef = collection(db, "shopReviews");
      await addDoc(reviewsRef, {
        rating,
        comment: comment.trim(),
        name: isLoggedIn ? user?.displayName?.trim() || "You" : name.trim() || "You",
        userId: isLoggedIn ? user?.uid ?? null : null,
        createdAt: serverTimestamp(),
      });

      setRating(0);
      setComment("");
      setName("");
      setJustSubmitted(true);
      window.setTimeout(() => setJustSubmitted(false), 2400);
    } catch (err) {
      console.error("Failed to submit shop review:", err);
      setError("Something went wrong submitting your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="shop-rating-heading"
      className="border-t border-[#DDD8CC] bg-[#F6F4EF]"
    >
      <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDD8CC] pb-5">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#C9A227]">
              Customer voices
            </p>
            <h2
              id="shop-rating-heading"
              className="mt-2 font-[var(--font-fraunces)] text-3xl sm:text-4xl"
            >
              Rate this shop
            </h2>
          </div>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2">
              <StarRow value={Math.round(average)} />
              <span className="text-sm text-[#1C2521]">{average.toFixed(1)}</span>
              <span className="text-sm text-[#77736A]">
                · {reviews.length} review{reviews.length === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,320px)_1fr]">
          {/* Summary + breakdown + form */}
          <div>
            <div className="flex items-baseline gap-4">
              <span className="font-[var(--font-fraunces)] text-5xl text-[#1C2521]">
                {average.toFixed(1)}
              </span>
              <div>
                <StarRow value={Math.round(average)} size={14} />
                <p className="mt-1 text-sm text-[#77736A]">
                  Based on {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              {[5, 4, 3, 2, 1].map((star, i) => {
                const count = breakdown[i];
                const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs text-[#77736A]">
                    <span className="w-3 text-right">{star}</span>
                    <div className="h-1.5 flex-1 overflow-hidden bg-[#EFEBE2]">
                      <div
                        className="h-full bg-[#C9A227] transition-all duration-500 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 border-t border-[#DDD8CC] pt-8">
              <h3 className="text-sm text-[#1C2521]">
                {isLoggedIn ? "Leave a rating" : "Your rating"}
              </h3>
              <form onSubmit={handleSubmit} className="mt-3 space-y-4">
                <StarRow value={rating} interactive size={22} onChange={setRating} />

                {!isLoggedIn && (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    className="w-full border border-[#DDD8CC] bg-transparent px-3 py-2 text-sm text-[#1C2521] placeholder:text-[#77736A] transition-colors focus:border-[#C9A227] focus:outline-none"
                  />
                )}

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was your experience shopping with us?"
                  rows={4}
                  className="w-full resize-y border border-[#DDD8CC] bg-transparent px-3 py-2 text-sm text-[#1C2521] placeholder:text-[#77736A] transition-colors focus:border-[#C9A227] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    rating === 0 ||
                    comment.trim().length === 0 ||
                    (!isLoggedIn && name.trim().length === 0)
                  }
                  className="inline-flex items-center gap-2 bg-[#1C2521] px-5 py-2.5 text-sm text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? "Submitting…" : "Submit rating"}
                </button>

                {justSubmitted && (
                  <p className="text-sm text-[#9A7414]">
                    Thanks — your review has been posted.
                  </p>
                )}
                {error && <p className="text-sm text-red-600">{error}</p>}
              </form>
            </div>
          </div>

          {/* Comments list */}
          <div className="divide-y divide-[#DDD8CC]">
            {loading && <p className="text-sm text-[#77736A]">Loading reviews…</p>}
            {!loading && reviews.length === 0 && (
              <p className="text-sm text-[#77736A]">
                Be the first to share how your shopping experience was.
              </p>
            )}
            {!loading &&
              reviews.map((r, i) => (
                <div
                  key={r.id}
                  className="py-6 first:pt-0"
                  style={{ animationDelay: `${Math.min(i, 4) * 60}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#EFEBE2] text-xs text-[#1C2521]">
                      {initials(r.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <span className="text-sm text-[#1C2521]">{r.name}</span>
                        <span className="text-xs text-[#77736A]">{formatDate(r.date)}</span>
                      </div>
                      <div className="mt-1">
                        <StarRow value={r.rating} size={13} />
                      </div>
                      <p className="mt-2 text-[15px] leading-relaxed text-[#77736A]">
                        {r.comment}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}