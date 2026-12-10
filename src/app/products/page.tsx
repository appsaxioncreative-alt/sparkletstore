'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getAllProducts } from '../../lib/store';
import type { Product } from '../../lib/types';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const wrap = 'mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12';
const grid = 'grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6';
const shape = (i: number) =>
  `rounded-[1.75rem] ${i % 2 === 0 ? 'rounded-tl-[5rem]' : 'rounded-tr-[5rem]'}`;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    getAllProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))],
    [products],
  );

  const filtered = products.filter((p) => {
    const matchesCategory = category === 'All' || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-paper text-ink">
      {/* Header box */}
      <section className={`${wrap} pt-6`}>
        <div className="animate-rise-in relative overflow-hidden rounded-[2.5rem] border border-line bg-white/40 px-6 py-8 sm:px-10 lg:py-10">
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-line" />
          <div aria-hidden="true" className="absolute -right-10 -top-14 h-44 w-44 rounded-full border border-dashed border-primary/40" />
          <span className="rounded-full border border-line bg-white/70 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-muted">
            The collection
          </span>
          <h1 className="mt-5 font-display text-4xl tracking-[-0.03em] sm:text-5xl">
            All <span className="italic">products</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted">
            Browse the full range. Filter by category or search for something specific.
          </p>
        </div>
      </section>

      {/* Sticky filter bar */}
      <section className="sticky top-0 z-20 bg-paper/90 py-3 backdrop-blur">
        <div className={`${wrap} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full rounded-full border border-line bg-white/70 px-5 py-2.5 text-sm placeholder:text-muted focus:border-primary focus:outline-none sm:w-72"
          />
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`shrink-0 rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  category === c
                    ? 'bg-ink text-white'
                    : 'border border-line bg-white/60 text-muted hover:border-primary hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product grid */}
      <section className={`${wrap} pb-16 pt-5`}>
        {loading ? (
          <div className={grid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className={`aspect-[4/5] bg-[#EFE6D2] ${shape(i)}`} />
                <div className="mt-3 h-4 w-3/4 rounded-full bg-[#EFE6D2]" />
                <div className="mt-2 h-6 w-1/3 rounded-full bg-[#EFE6D2]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[2.5rem] border border-dashed border-line py-20 text-center">
            <p className="font-display text-2xl italic text-primary-dark">
              No products match your search.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="mt-5 rounded-full bg-ink px-6 py-3 text-[11px] uppercase tracking-[0.16em] text-white"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-xs text-muted">
              {filtered.length} item{filtered.length === 1 ? '' : 's'}
              {category !== 'All' ? ` in ${category}` : ''}
            </p>
            <div className={grid}>
              {filtered.map((p, index) => {
                const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
                return (
                  <Link key={p.id} href={`/products/${p.id}`} className="group block">
                    <div
                      className={`relative aspect-[4/5] overflow-hidden bg-[#EFE6D2] transition-[border-radius] duration-500 ${shape(index)} ${
                        index % 2 === 0 ? 'group-hover:rounded-tl-[1.75rem]' : 'group-hover:rounded-tr-[1.75rem]'
                      }`}
                    >
                      {p.images?.[0] ? (
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-display italic text-primary-dark">
                          No image
                        </div>
                      )}

                      {p.stock === 0 && (
                        <span
                          className={`absolute top-3 rounded-full bg-ink px-3 py-1 text-[9px] uppercase tracking-[0.16em] text-white ${
                            index % 2 === 0 ? 'right-3' : 'left-3'
                          }`}
                        >
                          Sold out
                        </span>
                      )}

                      <div className="absolute bottom-3 left-3 right-3 translate-y-3 rounded-full bg-white/95 py-2.5 text-center text-[10px] uppercase tracking-[0.18em] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        View product →
                      </div>
                    </div>

                    <div className="mt-3 px-1">
                      <h3 className="line-clamp-2 text-sm leading-5">{p.name}</h3>
                      {p.category && <p className="mt-1 text-[11px] text-muted">{p.category}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                        <span className="rounded-full bg-[#EFE6D2] px-3 py-1">
                          {currency.format(hasDiscount ? p.discountPrice! : p.price)}
                        </span>
                        {hasDiscount && (
                          <span className="text-muted line-through">{currency.format(p.price)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}