'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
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

function ProductPageContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('id');

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    getProductById(productId)
      .then((result) => {
        setProduct(result);
      })
      .catch((error) => {
        console.error('Failed to load product:', error);
        setProduct(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [productId]);

  // ─────────────────────────────────────────────
  // NO PRODUCT ID
  // ─────────────────────────────────────────────

  if (!productId) {
    return (
      <main className="min-h-screen bg-white px-6 py-20">
        <div className="mx-auto max-w-xl text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Product not specified
          </h1>

          <p className="mt-3 text-gray-500">
            Please select a product from the products page.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:bg-gray-800"
          >
            Browse Products
          </Link>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────
  // LOADING
  // ─────────────────────────────────────────────

  if (loading) {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

            <p className="mt-4 text-sm text-gray-500">
              Loading product...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────
  // PRODUCT NOT FOUND
  // ─────────────────────────────────────────────

  if (!product) {
    return (
      <main className="min-h-screen bg-white px-6 py-20">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-3xl">
            ?
          </div>

          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            Product not found
          </h1>

          <p className="mt-3 text-gray-500">
            This product may have been removed or is no longer available.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:bg-gray-800"
          >
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────
  // PRODUCT DATA
  // ─────────────────────────────────────────────

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : ['/placeholder-product.jpg'];

  const originalPrice = Number(product.price ?? 0);

  const sellingPrice =
    product.discountPrice != null
      ? Number(product.discountPrice)
      : originalPrice;

  const hasDiscount =
    product.discountPrice != null &&
    Number(product.discountPrice) < originalPrice;

  const discountPercentage =
    hasDiscount && originalPrice > 0
      ? Math.round(
          ((originalPrice - sellingPrice) / originalPrice) * 100
        )
      : 0;

  const isInStock = Number(product.stock ?? 0) > 0;

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* ─────────────────────────────────────── */}
        {/* BREADCRUMB */}
        {/* ─────────────────────────────────────── */}

        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link
            href="/"
            className="transition hover:text-black"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            href="/products"
            className="transition hover:text-black"
          >
            Products
          </Link>

          <span>/</span>

          <span className="max-w-[250px] truncate text-gray-900">
            {product.name}
          </span>
        </div>

        {/* ─────────────────────────────────────── */}
        {/* PRODUCT SECTION */}
        {/* ─────────────────────────────────────── */}

        <div className="grid gap-10 lg:grid-cols-2">

          {/* ───────────────────────────────────── */}
          {/* IMAGES */}
          {/* ───────────────────────────────────── */}

          <div>
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">

              <Image
                src={images[activeImage]}
                alt={product.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />

              {hasDiscount && (
                <div className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow">
                  {discountPercentage}% OFF
                </div>
              )}
            </div>

            {/* THUMBNAILS */}

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                      activeImage === index
                        ? 'border-black'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} image ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="100px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ───────────────────────────────────── */}
          {/* PRODUCT INFORMATION */}
          {/* ───────────────────────────────────── */}

          <div className="flex flex-col">

            {/* CATEGORY */}

            {product.category && (
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-500">
                {product.category}
              </p>
            )}

            {/* NAME */}

            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              {product.name}
            </h1>

            {/* PRICE */}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-gray-900">
                {currency.format(sellingPrice)}
              </span>

              {hasDiscount && (
                <span className="text-lg text-gray-400 line-through">
                  {currency.format(originalPrice)}
                </span>
              )}
            </div>

            {/* STOCK */}

            <div className="mt-4">
              {isInStock ? (
                <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                  In Stock
                </span>
              ) : (
                <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                  Out of Stock
                </span>
              )}
            </div>

            {/* DESCRIPTION */}

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900">
                Description
              </h2>

              <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
                {product.description}
              </p>
            </div>

            {/* BOOKING */}

            {isInStock && (
              <div className="mt-8">
                <BookingFlow product={product} />
              </div>
            )}

            {/* OUT OF STOCK */}

            {!isInStock && (
              <div className="mt-8 rounded-xl border border-red-100 bg-red-50 p-4">
                <p className="font-medium text-red-700">
                  This product is currently out of stock.
                </p>

                <p className="mt-1 text-sm text-red-600">
                  Please check back later.
                </p>
              </div>
            )}

            {/* BACK */}

            <Link
              href="/products"
              className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-black"
            >
              ← Back to Products
            </Link>
          </div>
        </div>

        {/* ─────────────────────────────────────── */}
        {/* REVIEWS */}
        {/* ─────────────────────────────────────── */}

        <div className="mt-16 border-t pt-10">
          <ReviewSection productId={product.id} />
        </div>

      </div>
    </main>
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white">
          <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-6">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
              <p className="mt-4 text-sm text-gray-500">Loading...</p>
            </div>
          </div>
        </main>
      }
    >
      <ProductPageContent />
    </Suspense>
  );
}