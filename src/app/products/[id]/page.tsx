'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getProductById } from '../../../lib/store';
import BookingFlow from '../../../components/BookingFlow';
import ReviewSection from '../../../components/ReviewSection';
import type { Product } from '../../../lib/types';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxClosing, setLightboxClosing] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    getProductById(params.id).then((p) => {
      setProduct(p);
      setLoading(false);
    });
  }, [params?.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen]);

  function closeLightbox() {
    setLightboxClosing(true);
    window.setTimeout(() => {
      setLightboxOpen(false);
      setLightboxClosing(false);
    }, 180);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
        <div className="grid gap-12 sm:grid-cols-2">
          <div className="aspect-[4/5] w-full animate-pulse rounded-2xl bg-surface" />
          <div>
            <div className="h-3 w-20 animate-pulse bg-surface" />
            <div className="mt-3 h-10 w-4/5 animate-pulse bg-surface" />
            <div className="mt-5 h-7 w-32 animate-pulse bg-surface" />
            <div className="mt-6 space-y-2">
              <div className="h-3 w-full max-w-md animate-pulse bg-surface" />
              <div className="h-3 w-3/4 max-w-md animate-pulse bg-surface" />
            </div>
            <div className="mt-8 h-11 w-full max-w-xs animate-pulse bg-surface" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
        <p className="text-sm text-ink">We couldn&apos;t find that product.</p>
        <Link href="/products" className="mt-3 inline-block text-sm text-primary underline underline-offset-2">
          Back to shop
        </Link>
      </main>
    );
  }

  const hasDiscount =
    product.discountPrice != null && product.discountPrice < product.price;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <div className="animate-rise-in grid gap-12 sm:grid-cols-2" style={{ animationDelay: '60ms' }}>
        {/* Gallery — single grid cell; rail/main are internal flex so the
            column count never depends on how many images exist */}
        <div className="flex gap-3">
          {product.images.length > 1 && (
            <div className="hidden shrink-0 flex-col gap-3 sm:flex">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={`relative h-16 w-16 overflow-hidden rounded-xl border transition-colors ${
                    i === activeImage
                      ? 'border-ink'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-surface"
            >
              {product.images[activeImage] ? (
                <Image
                  src={product.images[activeImage]}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  sizes="(min-width: 640px) 45vw, 90vw"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted">
                  No image
                </div>
              )}
              <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-xs text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
                  <path d="M11 8v6M8 11h6" strokeLinecap="round" />
                </svg>
                View larger
              </span>
            </button>

            {/* Thumbnail row (mobile) */}
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2 sm:hidden">
                {product.images.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setActiveImage(i)}
                    aria-label={`Show image ${i + 1}`}
                    className={`relative h-16 w-16 overflow-hidden rounded-xl border transition-colors ${
                      i === activeImage
                        ? 'border-ink'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="text-sm text-muted">{product.category}</p>
          <h1 className="mt-2 font-display text-4xl leading-tight text-ink">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            {hasDiscount ? (
              <>
                <span className="text-lg text-muted line-through">
                  {currency.format(product.price)}
                </span>
                <span className="text-2xl text-accent-dark">
                  {currency.format(product.discountPrice!)}
                </span>
              </>
            ) : (
              <span className="text-2xl text-ink">{currency.format(product.price)}</span>
            )}
          </div>

          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
            {product.description}
          </p>

          <div className="my-6 h-px w-full max-w-md bg-line" />

          <div className="flex items-center gap-2 text-sm">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                product.stock > 0 ? 'bg-accent-dark' : 'bg-muted'
              }`}
            />
            <span className="text-muted">
              {product.stock > 0 ? `${product.stock} in stock` : 'Currently unavailable'}
            </span>
          </div>

          <div className="mt-8 max-w-xs">
            <BookingFlow product={product} />
          </div>
        </div>
      </div>

      <div className="animate-fade-in mt-16 border-t border-line pt-12" style={{ animationDelay: '160ms' }}>
        <ReviewSection productId={product.id} />
      </div>

      {/* Lightbox */}
      {lightboxOpen && product.images[activeImage] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeLightbox}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-6 ${
            lightboxClosing ? 'animate-fade-in [animation-direction:reverse]' : 'animate-fade-in'
          }`}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close"
            className="absolute right-6 top-6 text-white/80 transition-colors hover:text-white"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <div
            className={`relative h-full max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl ${
              lightboxClosing ? 'animate-scale-in [animation-direction:reverse]' : 'animate-scale-in'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={product.images[activeImage]}
              alt={product.name}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
          {product.images.length > 1 && (
            <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage(i);
                  }}
                  aria-label={`Show image ${i + 1}`}
                  className={`h-1.5 w-6 rounded-full transition-colors ${
                    i === activeImage ? 'bg-white' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}