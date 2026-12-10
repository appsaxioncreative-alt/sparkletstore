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

// Same curved shapes as the home page
const box = 'rounded-[2.5rem] border border-line bg-white/40 p-4 sm:p-6';
const wrap = 'mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12';

export default function ProductDetailClient() {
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
      <main className="mx-auto max-w-[1400px] px-5 pt-6 pb-16 sm:px-8 lg:px-12">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className={box}>
            <div className="aspect-[4/5] w-full animate-pulse rounded-2xl bg-surface" />
          </div>
          <div className={box}>
            <div className="h-6 w-24 animate-pulse rounded-full bg-surface" />
            <div className="mt-3 h-10 w-4/5 animate-pulse rounded-xl bg-surface" />
            <div className="mt-5 h-7 w-32 animate-pulse rounded-full bg-surface" />
            <div className="mt-6 h-24 w-full animate-pulse rounded-2xl bg-surface" />
            <div className="mt-8 h-11 w-full max-w-xs animate-pulse rounded-full bg-surface" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-[1400px] px-5 pt-6 pb-16 sm:px-8 lg:px-12">
        <div className={`${box} text-center`}>
          <p className="text-sm text-ink">We couldn&apos;t find that product.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-full border border-line px-5 py-2 text-sm text-primary"
          >
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  const hasDiscount =
    product.discountPrice != null && product.discountPrice < product.price;

  const thumbnails = product.images.map((img, i) => (
    <button
      key={img}
      type="button"
      onClick={() => setActiveImage(i)}
      aria-label={`Show image ${i + 1}`}
      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 transition-colors ${
        i === activeImage ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'
      }`}
    >
      <Image src={img} alt="" fill className="object-cover" sizes="64px" />
    </button>
  ));

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className={`${wrap} pt-6 pb-10`}>
      <Link
        href="/products"
        className="mb-4 inline-block rounded-full border border-line bg-white/70 px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] transition-colors hover:border-primary"
      >
        ← Back to shop
      </Link>
      <div className="animate-rise-in grid gap-6 lg:grid-cols-2">
        {/* Gallery box */}
        <div className={`${box} flex gap-3 self-start`}>
          {product.images.length > 1 && (
            <div className="hidden shrink-0 flex-col gap-3 sm:flex">{thumbnails}</div>
          )}

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] rounded-tl-[5rem] bg-[#EFE6D2] transition-[border-radius] duration-500 hover:rounded-tl-[1.75rem]"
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

            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto sm:hidden">{thumbnails}</div>
            )}
          </div>
        </div>

        {/* Details panel, shaped like the home hero */}
        <div className={`${box} relative overflow-hidden sm:p-10`}>
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-line" />
          <div aria-hidden="true" className="absolute -right-10 -top-14 h-44 w-44 rounded-full border border-dashed border-primary/40" />

          <div className="relative">
            <span className="inline-block rounded-full border border-line bg-white/70 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-muted">
              {product.category}
            </span>
            <h1 className="mt-5 font-display text-4xl leading-[1.02] tracking-[-0.03em] sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#EFE6D2] px-5 py-2 text-2xl">
                {currency.format(hasDiscount ? product.discountPrice! : product.price)}
              </span>
              {hasDiscount && (
                <span className="text-lg text-muted line-through">{currency.format(product.price)}</span>
              )}
            </div>

            <p className="mt-6 max-w-md text-sm leading-6 text-muted">{product.description}</p>

            <div className="mt-6 flex items-center gap-2 text-xs text-muted">
              <span className={`h-1.5 w-1.5 rounded-full ${product.stock > 0 ? 'bg-primary' : 'bg-muted'}`} />
              {product.stock > 0 ? `${product.stock} in stock` : 'Currently unavailable'}
            </div>

            <div className="mt-8 max-w-xs">
              <BookingFlow product={product} />
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Wave into the plum reviews section */}
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" className="-mb-px block h-[40px] w-full sm:h-[60px]">
        <path d="M0,24 C320,80 640,80 900,44 C1120,14 1300,20 1440,48 L1440,80 L0,80 Z" fill="#2E2333" />
      </svg>

      <section className="bg-[#2E2333] pb-20 pt-10">
        <div className={wrap}>
          <div className="rounded-[2.5rem] bg-paper p-5 sm:p-8">
            <ReviewSection productId={product.id} />
          </div>
        </div>
      </section>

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
            className="absolute right-6 top-6 z-10 rounded-full bg-white/10 p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <div
            className={`relative h-full max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-white/5 ${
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
            <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-ink/70 px-3 py-2">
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