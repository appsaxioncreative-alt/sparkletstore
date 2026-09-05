"use client";

import { JSX, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../context/AuthContext";
import { getAllProducts, getBookingsForUser } from "../lib/store";
import AuthModal from "../components/AuthModal";
import type { Product, Booking } from "../lib/types";
import ShopRatingSection from "../components/shoprating";

/* ─────────────────────────────────────────────
   Small brand-consistent line icons & motifs.
   Same vocabulary as the wordmark's gold dots:
   thin ink strokes, one gold accent each.
───────────────────────────────────────────── */

function DotDivider() {
  return (
    <div className="flex items-center justify-center gap-3 py-10">
      <span className="h-px w-16 bg-[#DDD8CC]" />
      <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
      <span className="h-px w-16 bg-[#DDD8CC]" />
    </div>
  );
}

function IconSprout() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1C2521" strokeWidth="1.3">
      <path d="M12 21V11" strokeLinecap="round" />
      <path d="M12 12c0-3.5-2.5-6-7-6 0 3.8 2.6 6 7 6Z" />
      <path d="M12 9c0-3 2.2-5 6-5 0 3.2-2.3 5-6 5Z" />
      <circle cx="12" cy="21" r="1" fill="#C9A227" stroke="none" />
    </svg>
  );
}

function IconCube() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1C2521" strokeWidth="1.3">
      <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" strokeLinejoin="round" />
      <path d="M4 7l8 4 8-4" strokeLinejoin="round" />
      <path d="M12 11v10" />
      <circle cx="12" cy="3" r="1" fill="#C9A227" stroke="none" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1C2521" strokeWidth="1.3">
      <path d="M12 3.5 5 6v6c0 4.4 2.9 7.5 7 8.5 4.1-1 7-4.1 7-8.5V6l-7-2.5Z" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="3.5" r="1" fill="#C9A227" stroke="none" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1C2521" strokeWidth="1.3">
      <path d="M4 6h16v10H9l-4 3.5V16H4V6Z" strokeLinejoin="round" />
      <path d="M8 10h8M8 13h5" strokeLinecap="round" />
      <circle cx="20" cy="6" r="1" fill="#C9A227" stroke="none" />
    </svg>
  );
}

/** Faint orbiting-rings graphic for behind the hero copy. Decorative only. */
function OrbitDoodle() {
  return (
    <svg
      className="pointer-events-none absolute -left-16 top-1/2 hidden h-[420px] w-[420px] -translate-y-1/2 opacity-[0.35] lg:block"
      viewBox="0 0 400 400"
      fill="none"
    >
      <circle cx="200" cy="200" r="170" stroke="#DDD8CC" strokeWidth="1" />
      <circle cx="200" cy="200" r="120" stroke="#DDD8CC" strokeWidth="1" />
      <circle cx="200" cy="200" r="70" stroke="#C9A227" strokeWidth="1" strokeDasharray="2 6" />
      <circle cx="330" cy="200" r="4" fill="#C9A227" />
      <circle cx="80" cy="120" r="3" fill="#DDD8CC" />
    </svg>
  );
}

/** Scattered dot texture for behind the dark membership CTA. */
function DotTexture() {
  const dots = [
    [10, 12], [28, 8], [46, 20], [8, 40], [34, 46], [58, 30],
    [70, 12], [80, 44], [92, 22], [18, 62], [50, 66], [66, 58],
    [86, 66], [4, 78], [40, 84], [96, 84],
  ];
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" viewBox="0 0 100 100" preserveAspectRatio="none">
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.8} fill="#DCC77A" />
      ))}
    </svg>
  );
}

export default function HomePage() {
  const { user, profile, loading } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    getAllProducts().then((all) => {
      setProducts(all.slice(0, 8));
    });
  }, []);

  useEffect(() => {
    if (user) {
      getBookingsForUser(user.uid).then(setBookings);
    } else {
      setBookings([]);
    }
  }, [user]);

  useEffect(() => {
    const t = window.setTimeout(() => setHeroReady(true), 60);
    return () => window.clearTimeout(t);
  }, []);

  const heroProduct = products[0];

  const categories = Array.from(
    new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    )
  ).slice(0, 4);

  const featureItems = [
    [IconSprout, "Thoughtfully chosen", "Curated essentials"],
    [IconCube, "Simple design", "Made for everyday"],
    [IconShield, "Quality first", "Built to last"],
    [IconChat, "Personal service", "We are here to help"],
  ] as const;

  return (
    <main className="min-h-screen bg-[#F6F4EF] text-[#1C2521]">

      {/* ═══════════════════════════════════════
          HERO
      ═══════════════════════════════════════ */}

      <section className="relative overflow-hidden">
        <OrbitDoodle />

        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-8 lg:pt-14">

          <div className="grid lg:grid-cols-[0.85fr_1.15fr] min-h-[680px]">

            {/* Hero text */}
            <div className="relative flex flex-col justify-center py-14 lg:pr-16">

              <div
                className={`mb-8 flex items-center gap-3 transition-all duration-700 ease-out ${
                  heroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
                }`}
              >
                <span className="h-px w-10 bg-[#C9A227]" />
                <span className="text-[11px] tracking-[0.28em] uppercase text-[#77736A]">
                  Sparkle Collection
                </span>
              </div>

              <h1
                className={`font-[var(--font-fraunces)] text-[52px] leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[82px] transition-all duration-700 ease-out ${
                  heroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: "80ms" }}
              >
                Everyday
                <br />
                <span className="italic">made beautiful.</span>
              </h1>

              <p
                className={`mt-8 max-w-md text-[15px] leading-7 text-[#77736A] transition-all duration-700 ease-out ${
                  heroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: "160ms" }}
              >
                Thoughtfully selected pieces for the home, the desk,
                and everything in between. Simple objects, made to stay.
              </p>

              <div
                className={`mt-10 flex flex-wrap items-center gap-4 transition-all duration-700 ease-out ${
                  heroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: "230ms" }}
              >
                <Link
                  href="/products"
                  className="group inline-flex items-center gap-5 bg-[#1C2521] px-7 py-4 text-[12px] tracking-[0.16em] uppercase text-white transition-all duration-300 hover:bg-[#C9A227]"
                >
                  Explore collection
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>

                <Link
                  href="/products"
                  className="px-4 py-4 text-[12px] tracking-[0.16em] uppercase text-[#1C2521] underline underline-offset-8 decoration-[#C9A227]"
                >
                  Shop all
                </Link>
              </div>

              {/* Small brand statement */}
              <div
                className={`mt-16 grid grid-cols-2 max-w-sm border-t border-[#DDD8CC] pt-6 transition-all duration-700 ease-out ${
                  heroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: "300ms" }}
              >
                <div>
                  <p className="font-[var(--font-fraunces)] text-xl">Thoughtful</p>
                  <p className="mt-1 text-xs text-[#77736A]">Selection</p>
                </div>
                <div>
                  <p className="font-[var(--font-fraunces)] text-xl">Made to last</p>
                  <p className="mt-1 text-xs text-[#77736A]">Everyday quality</p>
                </div>
              </div>
            </div>

            {/* Hero image */}
            
          </div>
        </div>
      </section>

      <DotDivider />

      {/* ═══════════════════════════════════════
          FEATURE STRIP — with line-icon illustrations
          Each tile now links through to a product detail page.
      ═══════════════════════════════════════ */}

      <section className="border-y border-[#DDD8CC] bg-[#EFEBE2]">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {featureItems.map(([Icon, title, subtitle], i) => {
              const IconComp = Icon as () => JSX.Element;
              const linkedProduct = products[i] ?? products[0];
              const href = linkedProduct ? `/products/${linkedProduct.id}` : "/products";

              return (
                <Link
                  key={title}
                  href={href}
                  className="group border-r border-[#DDD8CC] px-5 py-9 first:border-l sm:px-7 transition-colors duration-200 hover:bg-[#E9E5DC]"
                >
                  <IconComp />
                  <p className="mt-4 text-sm font-medium">{title}</p>
                  <p className="mt-1 text-xs text-[#77736A]">{subtitle}</p>
                  <span className="mt-3 inline-block text-[10px] tracking-[0.18em] uppercase text-[#C9A227] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    Shop this →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          CATEGORIES
      ═══════════════════════════════════════ */}

      {categories.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-24">
          <div className="flex items-end justify-between border-b border-[#DDD8CC] pb-5">
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#C9A227]">
                Explore
              </p>
              <h2 className="mt-2 font-[var(--font-fraunces)] text-3xl sm:text-4xl">
                Shop by category
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden text-xs tracking-[0.15em] uppercase underline underline-offset-8 sm:block"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-px bg-[#DDD8CC] sm:grid-cols-4">
            {categories.map((category, index) => {
              const categoryProduct = products.find(
                (product) => product.category === category
              );
              return (
                <Link
                  key={category}
                  href="/products"
                  className="group relative aspect-[0.85] overflow-hidden bg-[#E9E5DC]"
                >
                  {categoryProduct?.images?.[0] && (
                    <Image
                      src={categoryProduct.images[0]}
                      alt={category}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="25vw"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/35" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-white">
                    <span className="text-[10px] opacity-70">0{index + 1}</span>
                    <h3 className="mt-1 font-[var(--font-fraunces)] text-xl sm:text-2xl">
                      {category}
                    </h3>
                    <span className="mt-3 inline-block text-[10px] tracking-[0.18em] uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      Explore →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <DotDivider />

      {/* ═══════════════════════════════════════
          ACCOUNT
          Logged-in card now links to /orders, and the
          reservation count sits first, "Welcome back" second.
      ═══════════════════════════════════════ */}

      <section className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {loading ? null : user ? (
          <Link
            href="/orders"
            className="group flex flex-col border border-[#DDD8CC] bg-[#EEEBE3] px-6 py-7 transition-colors duration-200 hover:bg-[#E9E5DC] sm:flex-row-reverse sm:items-center sm:justify-between sm:px-8"
          >
            <div className="text-sm text-[#77736A]">
              {bookings.length === 0
                ? "You have no reservations yet."
                : `${bookings.length} reservation${bookings.length === 1 ? "" : "s"} active.`}
              <span className="ml-2 inline-block text-[10px] tracking-[0.18em] uppercase text-[#C9A227] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                View orders →
              </span>
            </div>
            <div className="mt-5 sm:mt-0">
              <p className="text-[10px] tracking-[0.25em] uppercase text-[#C9A227]">
                Your account
              </p>
              <p className="mt-2 font-[var(--font-fraunces)] text-2xl">
                Welcome back, {profile?.name || user.email}
              </p>
            </div>
          </Link>
        ) : (
          <div className="relative overflow-hidden bg-[#1C2521] px-7 py-10 text-white sm:px-10">
            <DotTexture />
            <div className="absolute right-0 top-0 h-40 w-40 translate-x-16 -translate-y-16 rounded-full border border-white/10" />

            <div className="relative sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#DCC77A]">
                  Become a member
                </p>
                <h2 className="mt-2 font-[var(--font-fraunces)] text-2xl sm:text-3xl">
                  Make your collection yours.
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-white/60">
                  Create an account to reserve pieces and keep track
                  of your requests.
                </p>
              </div>
              <button
                onClick={() => setAuthOpen(true)}
                className="mt-7 bg-[#C9A227] px-7 py-3.5 text-[11px] tracking-[0.16em] uppercase text-white transition-colors hover:bg-[#E8D28A] hover:text-[#1C2521] sm:mt-0"
              >
                Sign in / Join
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════
          PRODUCTS
      ═══════════════════════════════════════ */}

      <section className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-24">
        <div className="flex items-end justify-between border-b border-[#DDD8CC] pb-5">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#C9A227]">
              The collection
            </p>
            <h2 className="mt-2 font-[var(--font-fraunces)] text-3xl sm:text-4xl">
              Recently added
            </h2>
          </div>
          <Link
            href="/products"
            className="text-xs tracking-[0.15em] uppercase underline underline-offset-8"
          >
            View all
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {products.map((product, index) => (
              <Link key={product.id} href={`/products/${product.id}`} className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#E9E5DC]">
                  {product.images?.[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="font-[var(--font-fraunces)] italic text-[#77736A]">
                        No image
                      </span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 bg-[#F6F4EF]/90 px-2 py-1 text-[9px] tracking-widest">
                    0{index + 1}
                  </span>
                  <div className="absolute bottom-4 left-4 right-4 translate-y-3 bg-white/95 py-3 text-center text-[10px] tracking-[0.18em] uppercase opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View product →
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm">{product.name}</h3>
                      {product.category && (
                        <p className="mt-1 text-[11px] text-[#77736A]">{product.category}</p>
                      )}
                    </div>
                    <p className="whitespace-nowrap text-sm">
                      ₹{product.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="font-[var(--font-fraunces)] text-2xl italic text-[#77736A]">
              The collection is coming soon.
            </p>
          </div>
        )}
      </section>

           {/* ═══════════════════════════════════════
          EDITORIAL
      ═══════════════════════════════════════ */}

      <section className="bg-[#E8E3D9]">
        <div className="mx-auto grid max-w-[1400px] lg:grid-cols-2">
          <div className="flex min-h-[460px] flex-col justify-center px-6 py-16 sm:px-12 lg:px-20">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#9A7414]">
              Our philosophy
            </p>
            <h2 className="mt-5 max-w-xl font-[var(--font-fraunces)] text-4xl leading-tight sm:text-5xl">
              Less, but
              <br />
              <span className="italic">better.</span>
            </h2>
            <p className="mt-7 max-w-md text-sm leading-7 text-[#77736A]">
              We believe the things around us should earn their place.
              That's why every piece is selected with an eye for quality,
              simplicity and everyday usefulness.
            </p>
            <Link
              href="/products"
              className="mt-8 w-fit border-b border-[#1C2521] pb-2 text-[11px] tracking-[0.18em] uppercase"
            >
              Discover the collection
            </Link>
          </div>

          <div className="relative min-h-[460px] overflow-hidden bg-[#D8D2C5]">
            {(() => {
              // Fall back through any product that actually has an image,
              // instead of only ever checking products[1].
              const editorialProduct =
                products.find((p) => p.images?.[0]) ?? null;

              if (editorialProduct?.images?.[0]) {
                return (
                  <Image
                    src={editorialProduct.images[0]}
                    alt={editorialProduct.name}
                    fill
                    className="object-cover"
                    sizes="50vw"
                  />
                );
              }

              // No product image available anywhere — show a deliberate
              // motif instead of a flat empty rectangle.
              return (
                <div className="flex h-full items-center justify-center">
                  <span className="font-[var(--font-fraunces)] text-2xl italic text-[#77736A]">
                    Sparkle Collection
                  </span>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          SHOP RATING & COMMENTS — bottom of page
      ═══════════════════════════════════════ */}

      <ShopRatingSection />

      {/* Footer intentionally left untouched — rendered by the layout / a
          separate Footer component, whichever your project already uses. */}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}