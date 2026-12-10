"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../context/AuthContext";
import { getAllProducts, getBookingsForUser } from "../lib/store";
import AuthModal from "../components/AuthModal";
import type { Product, Booking } from "../lib/types";
import ShopRatingSection from "../components/shoprating";

/* ─────────────────────────────────────────────
   PRODUCT-CENTRIC LAYOUT — same palette, curves kept.

   1 Compact hero        cream      #F6F4EF
   2 Categories + Shop   gold-cream #FBF6EA   (filterable grid)
   3 Category spotlights cream      #F6F4EF
   4 Feedback            plum       #2E2333
───────────────────────────────────────────── */

const PAGE_SIZE = 12;
type SortKey = "featured" | "price-asc" | "price-desc";

/* ── Shared shapes ───────────────── */

function WaveDivider({
  from,
  to,
  variant = 1,
  flip = false,
}: {
  from: string;
  to: string;
  variant?: 1 | 2 | 3;
  flip?: boolean;
}) {
  const paths = {
    1: "M0,40 C240,90 480,0 720,32 C960,64 1200,8 1440,40 L1440,80 L0,80 Z",
    2: "M0,56 C360,-4 1080,104 1440,24 L1440,80 L0,80 Z",
    3: "M0,24 C320,80 640,80 900,44 C1120,14 1300,20 1440,48 L1440,80 L0,80 Z",
  };
  return (
    <div style={{ backgroundColor: from }} aria-hidden="true">
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className={`block h-[40px] w-full sm:h-[60px] ${flip ? "-scale-x-100" : ""}`}
      >
        <path d={paths[variant]} fill={to} />
      </svg>
    </div>
  );
}

function CircleBadge({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-full bg-[#1C2521] text-[#E8D28A] shadow-[0_18px_40px_-18px_rgba(28,37,33,0.6)] ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full motion-safe:animate-[spin_24s_linear_infinite]"
        aria-hidden="true"
      >
        <defs>
          <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text fontSize="9.5" letterSpacing="3.2" fill="currentColor" style={{ textTransform: "uppercase" }}>
          <textPath href="#badge-circle">sparklet · made to stay · sparklet · made to stay ·</textPath>
        </text>
      </svg>
      <span className="absolute h-2.5 w-2.5 rounded-full bg-[#C9A227]" />
    </div>
  );
}

function DotTexture({ color = "#DCC77A" }: { color?: string }) {
  const dots = [
    [10, 12], [28, 8], [46, 20], [8, 40], [34, 46], [58, 30],
    [70, 12], [80, 44], [92, 22], [18, 62], [50, 66], [66, 58],
    [86, 66], [4, 78], [40, 84], [96, 84],
  ];
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.8} fill={color} />
      ))}
    </svg>
  );
}

function QuoteDoodle() {
  return (
    <svg viewBox="0 0 120 90" fill="none" className="h-full w-full" aria-hidden="true">
      <path
        d="M22 10C10 18 4 30 4 44c0 12 8 20 18 20 9 0 16-7 16-16 0-8-6-14-14-14-2 0-4 .3-5 .8C21 24 27 16 38 10L22 10Z"
        stroke="#D8B65A"
        strokeWidth="1.3"
      />
      <path
        d="M78 10C66 18 60 30 60 44c0 12 8 20 18 20 9 0 16-7 16-16 0-8-6-14-14-14-2 0-4 .3-5 .8 2-10 8-18 19-24L78 10Z"
        stroke="#D8B65A"
        strokeWidth="1.3"
      />
    </svg>
  );
}

/* ── Product card ───────────────── */

function ProductCard({ product, index }: { product: Product; index: number }) {
  const even = index % 2 === 0;
  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div
        className={`relative aspect-[4/5] overflow-hidden bg-[#EFE6D2] transition-[border-radius] duration-500 ${
          even
            ? "rounded-[1.75rem] rounded-tl-[5rem] group-hover:rounded-tl-[1.75rem]"
            : "rounded-[1.75rem] rounded-tr-[5rem] group-hover:rounded-tr-[1.75rem]"
        }`}
      >
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-[var(--font-fraunces)] italic text-[#9A7414]">No image</span>
          </div>
        )}

        {product.category && (
          <span
            className={`absolute top-3 rounded-full bg-[#FBF6EA]/90 px-3 py-1 text-[9px] tracking-[0.16em] uppercase text-[#9A7414] backdrop-blur ${
              even ? "right-3" : "left-3"
            }`}
          >
            {product.category}
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 translate-y-3 rounded-full bg-white/95 py-2.5 text-center text-[10px] tracking-[0.18em] uppercase opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View product →
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3 px-1">
        <h3 className="line-clamp-2 text-sm leading-5">{product.name}</h3>
        <p className="whitespace-nowrap rounded-full bg-[#EFE6D2] px-3 py-1 text-sm">
          ₹{product.price.toLocaleString("en-IN")}
        </p>
      </div>
    </Link>
  );
}

function ProductSkeleton({ index }: { index: number }) {
  return (
    <div>
      <div
        className={`aspect-[4/5] animate-pulse bg-[#EFE6D2] ${
          index % 2 === 0 ? "rounded-[1.75rem] rounded-tl-[5rem]" : "rounded-[1.75rem] rounded-tr-[5rem]"
        }`}
      />
      <div className="mt-3 flex justify-between gap-3 px-1">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#EFE6D2]" />
        <div className="h-6 w-16 animate-pulse rounded-full bg-[#EFE6D2]" />
      </div>
    </div>
  );
}

function getTimeGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

function scrollToShop() {
  document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function HomePage() {
  const { user, profile, loading } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [authOpen, setAuthOpen] = useState(false);

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [sort, setSort] = useState<SortKey>("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    getAllProducts()
      .then(setProducts)
      .finally(() => setProductsLoaded(true));
  }, []);

  useEffect(() => {
    if (user) {
      getBookingsForUser(user.uid).then(setBookings);
    } else {
      setBookings([]);
    }
  }, [user]);

  // Reset paging whenever the filter or sort changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, sort]);

  const timeGreeting = useMemo(() => getTimeGreeting(), []);

  const categories = useMemo(() => {
    const counts = new Map<string, { count: number; image?: string }>();
    for (const p of products) {
      if (!p.category) continue;
      const entry = counts.get(p.category) ?? { count: 0, image: undefined };
      entry.count += 1;
      if (!entry.image && p.images?.[0]) entry.image = p.images[0];
      counts.set(p.category, entry);
    }
    return Array.from(counts, ([name, v]) => ({ name, ...v }));
  }, [products]);

  const filtered = useMemo(() => {
    const list =
      activeCategory === "All" ? [...products] : products.filter((p) => p.category === activeCategory);
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCategory, sort]);

  const visible = filtered.slice(0, visibleCount);
  const heroImages = products.filter((p) => p.images?.[0]).slice(0, 3);
  const spotlights = categories.filter((c) => c.count >= 2).slice(0, 3);

  function pickCategory(name: string) {
    setActiveCategory(name);
    scrollToShop();
  }

  return (
    <main className="min-h-screen bg-[#F6F4EF] text-[#1C2521]">

      {/* ═══════════════════════════════════════
          1 · COMPACT HERO — cream
      ═══════════════════════════════════════ */}

      <section className="bg-[#F6F4EF]">
        <div className="mx-auto max-w-[1400px] px-5 pt-6 sm:px-8 lg:px-12">
          <div className="animate-rise-in relative overflow-hidden rounded-[2.5rem] border border-[#DDD8CC] bg-white/40 px-6 py-8 sm:px-10 lg:py-10">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#DDD8CC]" />
            <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full border border-dashed border-[#C9A227]/40" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <span className="rounded-full border border-[#DDD8CC] bg-white/70 px-4 py-1.5 text-[10px] tracking-[0.28em] uppercase text-[#77736A]">
                  sparklet Collection
                </span>
                <h1 className="mt-5 font-[var(--font-fraunces)] text-4xl leading-[1.02] tracking-[-0.03em] sm:text-5xl">
                  Everyday <span className="italic">made beautiful.</span>
                </h1>
                <p className="mt-3 max-w-md text-sm leading-6 text-[#77736A]">
                  Thoughtfully selected pieces for the home, the desk, and everything in between.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    onClick={scrollToShop}
                    className="group inline-flex items-center gap-3 rounded-full bg-[#1C2521] py-1.5 pl-6 pr-1.5 text-[11px] tracking-[0.16em] uppercase text-white transition-colors hover:bg-[#C9A227]"
                  >
                    Shop now
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-transform group-hover:translate-y-0.5">
                      ↓
                    </span>
                  </button>

                  {/* Account pill — replaces the old full greeting section */}
                  {loading ? null : user ? (
                    <Link
                      href="/orders"
                      className="inline-flex items-center gap-3 rounded-full border border-[#DDD8CC] bg-white/70 py-1.5 pl-1.5 pr-5 text-xs transition-colors hover:border-[#C9A227]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C9A227] font-[var(--font-fraunces)] text-sm text-[#1C2521]">
                        {(profile?.name || user.email || "?").charAt(0).toUpperCase()}
                      </span>
                      <span>
                        {timeGreeting}, {profile?.name?.split(" ")[0] || "there"}
                        <span className="text-[#77736A]">
                          {" · "}
                          {bookings.length === 0
                            ? "no reservations"
                            : `${bookings.length} reservation${bookings.length === 1 ? "" : "s"}`}
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <button
                      onClick={() => setAuthOpen(true)}
                      className="rounded-full border border-[#DDD8CC] bg-white/70 px-5 py-3 text-[11px] tracking-[0.16em] uppercase transition-colors hover:border-[#C9A227]"
                    >
                      Sign in / Join
                    </button>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#77736A]">
                  {["Curated essentials", "Built to last", "Personal service"].map((t) => (
                    <span key={t} className="inline-flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Small overlapping product circles */}
              <div className="relative hidden h-[220px] lg:block">
                {heroImages.map((p, i) => {
                  const pos = [
                    "left-[8%] top-2 h-44 w-36 rounded-t-[999px] rounded-b-[1.5rem]",
                    "left-[44%] top-10 h-36 w-36 rounded-full border-[5px] border-[#F6F4EF]",
                    "left-[30%] bottom-0 h-24 w-24 rounded-full border-[5px] border-[#F6F4EF]",
                  ][i];
                  return (
                    <div key={p.id} className={`absolute overflow-hidden bg-[#E9E5DC] ${pos}`}>
                      <Image src={p.images[0]} alt={p.name} fill className="object-cover" sizes="180px" />
                    </div>
                  );
                })}
                <CircleBadge className="absolute right-2 top-0 h-24 w-24" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider from="#F6F4EF" to="#FBF6EA" variant={1} />

      {/* ═══════════════════════════════════════
          2 · CATEGORIES + SHOP — gold-cream
      ═══════════════════════════════════════ */}

      <section className="bg-[#FBF6EA]">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pb-16 pt-6">

          {/* Category circles */}
          {categories.length > 0 && (
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#9A7414]">Shop by category</p>
              <div className="-mx-5 mt-4 flex gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:gap-7">
                {categories.map((c) => {
                  const active = activeCategory === c.name;
                  return (
                    <button
                      key={c.name}
                      onClick={() => pickCategory(c.name)}
                      className="group flex w-20 shrink-0 flex-col items-center text-center sm:w-24"
                    >
                      <span
                        className={`relative h-20 w-20 overflow-hidden rounded-full bg-[#EFE6D2] ring-2 ring-offset-4 ring-offset-[#FBF6EA] transition-all duration-300 sm:h-24 sm:w-24 ${
                          active ? "ring-[#C9A227]" : "ring-transparent group-hover:ring-[#E8DEC4]"
                        }`}
                      >
                        {c.image ? (
                          <Image
                            src={c.image}
                            alt={c.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                            sizes="96px"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center font-[var(--font-fraunces)] text-2xl italic text-[#9A7414]">
                            {c.name.charAt(0)}
                          </span>
                        )}
                      </span>
                      <span className={`mt-3 text-xs ${active ? "font-medium text-[#1C2521]" : "text-[#77736A]"}`}>
                        {c.name}
                      </span>
                      <span className="text-[10px] text-[#9A7414]">{c.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sticky filter bar */}
          <div
            id="shop"
            className="sticky top-0 z-20 -mx-5 mt-8 scroll-mt-4 bg-[#FBF6EA]/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
                {["All", ...categories.map((c) => c.name)].map((name) => {
                  const active = activeCategory === name;
                  return (
                    <button
                      key={name}
                      onClick={() => setActiveCategory(name)}
                      className={`shrink-0 rounded-full px-4 py-2 text-[11px] tracking-[0.12em] uppercase transition-all duration-300 ${
                        active
                          ? "bg-[#1C2521] text-white"
                          : "border border-[#E8DEC4] bg-white/60 text-[#77736A] hover:border-[#C9A227] hover:text-[#1C2521]"
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-[#77736A] sm:inline">
                  {filtered.length} piece{filtered.length === 1 ? "" : "s"}
                </span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="rounded-full border border-[#E8DEC4] bg-white/70 px-4 py-2 text-xs outline-none focus:border-[#C9A227]"
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-end justify-between">
            <h2 className="font-[var(--font-fraunces)] text-3xl sm:text-4xl">
              {activeCategory === "All" ? "All pieces" : activeCategory}
            </h2>
            <Link
              href="/products"
              className="text-xs tracking-[0.15em] uppercase underline decoration-[#C9A227] underline-offset-8"
            >
              Full catalogue
            </Link>
          </div>

          {/* Product grid */}
          {!productsLoaded ? (
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} index={i} />
              ))}
            </div>
          ) : visible.length > 0 ? (
            <>
              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
                {visible.map((product, index) => (
                  <div key={product.id} className="animate-rise-in" style={{ animationDelay: `${(index % PAGE_SIZE) * 40}ms` }}>
                    <ProductCard product={product} index={index} />
                  </div>
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-12 flex justify-center">
                  <button
                    onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                    className="rounded-full border border-[#1C2521] px-8 py-3.5 text-[11px] tracking-[0.16em] uppercase transition-colors hover:bg-[#1C2521] hover:text-white"
                  >
                    Show more · {filtered.length - visibleCount} left
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6 rounded-[2.5rem] border border-dashed border-[#E8DEC4] py-20 text-center">
              <p className="font-[var(--font-fraunces)] text-2xl italic text-[#9A7414]">
                {products.length === 0 ? "The collection is coming soon." : "Nothing here yet."}
              </p>
              {activeCategory !== "All" && (
                <button
                  onClick={() => setActiveCategory("All")}
                  className="mt-5 rounded-full bg-[#1C2521] px-6 py-3 text-[11px] tracking-[0.16em] uppercase text-white"
                >
                  See all pieces
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          3 · CATEGORY SPOTLIGHTS — cream
      ═══════════════════════════════════════ */}

      {spotlights.length > 0 && (
        <>
          <WaveDivider from="#FBF6EA" to="#F6F4EF" variant={2} flip />
          <section className="bg-[#F6F4EF]">
            <div className="mx-auto max-w-[1400px] space-y-16 px-5 py-14 sm:px-8 lg:px-12">
              {spotlights.map((c, si) => {
                const items = products.filter((p) => p.category === c.name).slice(0, 4);
                return (
                  <div key={c.name}>
                    <div className="mb-5 flex items-end justify-between">
                      <div>
                        <p className="text-[10px] tracking-[0.28em] uppercase text-[#C9A227]">
                          Spotlight 0{si + 1}
                        </p>
                        <h2 className="mt-1 font-[var(--font-fraunces)] text-2xl sm:text-3xl">{c.name}</h2>
                      </div>
                      <button
                        onClick={() => pickCategory(c.name)}
                        className="rounded-full border border-[#DDD8CC] px-5 py-2.5 text-xs tracking-[0.15em] uppercase transition-colors hover:border-[#C9A227] hover:bg-white/60"
                      >
                        See all {c.count}
                      </button>
                    </div>

                    <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0">
                      {/* Arch category card */}
                      <button
                        onClick={() => pickCategory(c.name)}
                        className="group relative aspect-[4/5] w-[46%] shrink-0 snap-start overflow-hidden rounded-t-[999px] rounded-b-[1.75rem] bg-[#1C2521] text-left text-white sm:w-[30%] lg:w-auto"
                      >
                        {c.image && (
                          <Image
                            src={c.image}
                            alt={c.name}
                            fill
                            className="object-cover opacity-60 transition-all duration-700 group-hover:scale-105 group-hover:opacity-50"
                            sizes="(min-width: 1024px) 20vw, 46vw"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1C2521] via-[#1C2521]/30 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-5 text-center">
                          <p className="font-[var(--font-fraunces)] text-xl italic">{c.name}</p>
                          <span className="mt-3 inline-block rounded-full bg-[#C9A227] px-4 py-1.5 text-[10px] tracking-[0.16em] uppercase">
                            Shop →
                          </span>
                        </div>
                      </button>

                      {items.map((p, i) => (
                        <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
                          <ProductCard product={p} index={i + 1} />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      <WaveDivider from={spotlights.length > 0 ? "#F6F4EF" : "#FBF6EA"} to="#2E2333" variant={3} />

      {/* ═══════════════════════════════════════
          4 · FEEDBACK — plum
      ═══════════════════════════════════════ */}

      <section className="relative overflow-hidden bg-[#2E2333]">
        <DotTexture color="#8A7A94" />
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full border border-white/5" />
        <div className="pointer-events-none absolute left-6 top-8 h-16 w-24 opacity-60 sm:left-12">
          <QuoteDoodle />
        </div>

        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-16 pb-4 text-center text-white">
          <p className="mx-auto w-fit rounded-full border border-[#D8B65A]/30 px-4 py-1.5 text-[10px] tracking-[0.28em] uppercase text-[#D8B65A]">
            In their words
          </p>
          <h2 className="mt-4 font-[var(--font-fraunces)] text-3xl sm:text-4xl">
            What people say after they shop with us
          </h2>
        </div>

        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pb-20 pt-10">
          <div className="overflow-hidden rounded-[2.5rem] bg-[#F6F4EF] p-2 sm:p-4">
            <ShopRatingSection />
          </div>
        </div>
      </section>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}