'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getAllProducts } from '../../lib/store';
import type { Product } from '../../lib/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    getAllProducts().then((all) => {
      setProducts(all);
      setLoading(false);
    });
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products],
  );

  const filtered = products.filter((p) => {
    const matchesCategory = category === 'All' || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-[#F6F4EF] text-[#1C2521]">

      {/* ═══════════════════════════════════════
          PAGE HEADER
      ═══════════════════════════════════════ */}

      <section className="border-b border-[#DDD8CC]">
        <div className="mx-auto max-w-[1400px] px-5 pt-16 pb-10 sm:px-8 lg:px-12">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#C9A227]">
            The collection
          </p>
          <h1 className="mt-2 font-[var(--font-fraunces)] text-4xl sm:text-5xl">
            All products
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#77736A]">
            Browse the full range — filter by category or search for something specific.
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FILTER BAR — search + category, aligned in one row on desktop
      ═══════════════════════════════════════ */}

      <section className="sticky top-0 z-10 border-b border-[#DDD8CC] bg-[#F6F4EF]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1400px] px-5 py-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full border border-[#DDD8CC] bg-transparent px-4 py-2.5 text-sm text-[#1C2521] placeholder:text-[#9B968A] transition-colors focus:border-[#C9A227] focus:outline-none sm:w-72"
            />

            <div className="flex flex-wrap gap-2 sm:justify-end">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-4 py-2 text-[11px] tracking-[0.1em] uppercase transition-colors ${
                    category === c
                      ? 'bg-[#1C2521] text-white'
                      : 'border border-[#DDD8CC] text-[#77736A] hover:border-[#1C2521] hover:text-[#1C2521]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {!loading && (
            <p className="mt-4 text-xs text-[#9B968A]">
              {filtered.length} item{filtered.length === 1 ? '' : 's'}
              {category !== 'All' ? ` in ${category}` : ''}
            </p>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          PRODUCT GRID
      ═══════════════════════════════════════ */}

      <section className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:px-12">
        {loading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/5] bg-[#E9E5DC]" />
                <div className="mt-4 h-3 w-3/4 bg-[#E9E5DC]" />
                <div className="mt-2 h-3 w-1/3 bg-[#E9E5DC]" />
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="py-24 text-center">
            <p className="font-[var(--font-fraunces)] text-2xl italic text-[#77736A]">
              No products match your search.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="mt-5 text-[11px] tracking-[0.16em] uppercase underline underline-offset-8"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {filtered.map((p, index) => {
              const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
              return (
                <Link key={p.id} href={`/products/${p.id}`} className="group flex flex-col">
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#E9E5DC]">
                    {p.images?.[0] ? (
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-[var(--font-fraunces)] italic text-sm text-[#77736A]">
                          No image
                        </span>
                      </div>
                    )}

                    <span className="absolute left-3 top-3 bg-[#F6F4EF]/90 px-2 py-1 text-[9px] tracking-widest">
                      0{index + 1}
                    </span>

                    {p.stock === 0 && (
                      <span className="absolute right-3 top-3 bg-[#1C2521] px-2 py-1 text-[9px] tracking-widest text-white">
                        Sold out
                      </span>
                    )}

                    <div className="absolute bottom-4 left-4 right-4 translate-y-3 bg-white/95 py-3 text-center text-[10px] tracking-[0.18em] uppercase opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      View product →
                    </div>
                  </div>

                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm text-[#1C2521]">{p.name}</h3>
                        {p.category && (
                          <p className="mt-1 text-[11px] text-[#77736A]">{p.category}</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      {hasDiscount ? (
                        <>
                          <span className="text-sm text-[#9B968A] line-through">
                            ₹{p.price.toFixed(2)}
                          </span>
                          <span className="text-sm text-[#9A7414]">
                            ₹{p.discountPrice!.toFixed(2)}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-[#1C2521]">${p.price.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}