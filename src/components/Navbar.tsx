"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import AuthModal from "./AuthModal";

export default function Navbar() {
  const { user, profile, signOut } = useAuth();

  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-[#1C2521] px-4 py-2 text-center text-[9px] font-medium tracking-[0.25em] uppercase text-white/80">
        Discover the new collection · Made for everyday
      </div>

      <header className="sticky top-0 z-50 border-b border-[#DDD8CC] bg-[#F6F4EF]/95 backdrop-blur-md">

        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">

          <div className="relative flex h-[78px] items-center justify-between">

            {/* ─────────────────────────
                MOBILE MENU BUTTON
            ───────────────────────── */}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-start lg:hidden"
              aria-label="Toggle menu"
            >
              <div className="space-y-1.5">

                <span
                  className={`block h-px w-5 bg-[#1C2521] transition-transform duration-300 ${
                    mobileOpen
                      ? "translate-y-[4px] rotate-45"
                      : ""
                  }`}
                />

                <span
                  className={`block h-px w-5 bg-[#1C2521] transition-opacity duration-300 ${
                    mobileOpen ? "opacity-0" : ""
                  }`}
                />

                <span
                  className={`block h-px w-5 bg-[#1C2521] transition-transform duration-300 ${
                    mobileOpen
                      ? "-translate-y-[4px] -rotate-45"
                      : ""
                  }`}
                />

              </div>
            </button>


            {/* ─────────────────────────
                LEFT NAVIGATION
            ───────────────────────── */}

            <nav className="hidden items-center gap-9 lg:flex">

              <Link href="/" className="nav-link">
                Home
              </Link>

              <Link href="/products" className="nav-link">
                Shop
              </Link>

              <Link href="/products" className="nav-link">
                Collections
              </Link>

            </nav>


            {/* ─────────────────────────
                CENTER BRAND
            ───────────────────────── */}

            <Link
              href="/"
              className="absolute left-1/2 -translate-x-1/2 text-center"
            >

              <div className="flex items-center justify-center gap-2">

                <span className="h-1 w-1 rounded-full bg-[#C9A227]" />

                <span className="font-[var(--font-fraunces)] text-[24px] tracking-[-0.04em] sm:text-[28px]">
                  Sparkle
                </span>

                <span className="h-1 w-1 rounded-full bg-[#C9A227]" />

              </div>

              <p className="mt-[-1px] text-[7px] font-medium tracking-[0.45em] uppercase text-[#77736A]">
                Store
              </p>

            </Link>


            {/* ─────────────────────────
                RIGHT SIDE
            ───────────────────────── */}

            <div className="ml-auto flex items-center gap-1 sm:gap-2">

              {/* Search */}
              <button
                className="hidden h-10 w-10 items-center justify-center text-[#1C2521] transition-colors hover:text-[#C9A227] sm:flex"
                aria-label="Search"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
              </button>


              {/* Wishlist */}
              <button
                className="hidden h-10 w-10 items-center justify-center text-[#1C2521] transition-colors hover:text-[#C9A227] sm:flex"
                aria-label="Wishlist"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                >
                  <path d="M20.8 8.7c0 5.5-8.8 10.2-8.8 10.2S3.2 14.2 3.2 8.7A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.8 2.3Z" />
                </svg>
              </button>


              {/* Account */}
              {user ? (

                <div className="relative">

                  <button
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex h-10 items-center gap-2"
                  >

                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C9A227] font-medium text-xs text-white">
                      {(profile?.name || user.email || "?")
                        .charAt(0)
                        .toUpperCase()}
                    </span>

                    <span className="hidden max-w-[100px] truncate text-[11px] tracking-wide lg:block">
                      {profile?.name || "Account"}
                    </span>

                    <svg
                      className={`hidden transition-transform duration-200 lg:block ${
                        menuOpen ? "rotate-180" : ""
                      }`}
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>

                  </button>


                  {/* Account dropdown */}
                  {menuOpen && (

                    <div className="absolute right-0 top-12 w-64 overflow-hidden border border-[#DDD8CC] bg-[#F6F4EF] shadow-xl">

                      <div className="border-b border-[#DDD8CC] px-5 py-4">

                        <p className="text-[9px] tracking-[0.2em] uppercase text-[#C9A227]">
                          Account
                        </p>

                        <p className="mt-1 truncate text-sm">
                          {profile?.name || "Welcome"}
                        </p>

                        <p className="mt-1 truncate text-xs text-[#77736A]">
                          {user.email}
                        </p>

                      </div>

                      <Link
                        href="/"
                        onClick={() => setMenuOpen(false)}
                        className="block px-5 py-3 text-sm transition-colors hover:bg-[#EBE7DE]"
                      >
                        My account
                      </Link>

                      <Link
                        href="/orders"
                        onClick={() => setMenuOpen(false)}
                        className="block border-t border-[#DDD8CC] px-5 py-3 text-sm transition-colors hover:bg-[#EBE7DE]"
                      >
                        My orders
                      </Link>

                      <button
                        onClick={async () => {
                          setMenuOpen(false);
                          await signOut();
                        }}
                        className="w-full border-t border-[#DDD8CC] px-5 py-4 text-left text-base font-medium transition-colors hover:bg-[#EBE7DE]"
                      >
                        Sign out
                      </button>

                    </div>

                  )}

                </div>

              ) : (

                <button
                  onClick={() => setAuthOpen(true)}
                  className="hidden border-b border-[#1C2521] px-2 py-1 text-[10px] font-medium tracking-[0.16em] uppercase transition-colors hover:border-[#C9A227] hover:text-[#C9A227] sm:block"
                >
                  Sign in
                </button>

              )}


              {/* Orders */}
              <Link
                href="/orders"
                className="flex h-10 w-10 items-center justify-center text-[#1C2521] transition-colors hover:text-[#C9A227]"
                aria-label="My orders"
              >

                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                >
                  <path d="M4 7h16v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z" />
                  <path d="M4 7 6 3h12l2 4" />
                  <path d="M9 11h6" />
                </svg>

              </Link>

            </div>

          </div>

        </div>


        {/* ─────────────────────────
            MOBILE NAVIGATION
        ───────────────────────── */}

        <div
          className={`overflow-hidden border-t border-[#DDD8CC] bg-[#F6F4EF] transition-all duration-500 lg:hidden ${
            mobileOpen
              ? "max-h-[520px] opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >

          <nav className="px-6 py-6">

            <div className="flex flex-col">

              {[
                ["Home", "/"],
                ["Shop", "/products"],
                ["Collections", "/products"],
              ].map(([label, href], index) => (

                <Link
                  key={label}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-[#DDD8CC] py-5 font-[var(--font-fraunces)] text-2xl"
                >

                  <span>{label}</span>

                  <span className="text-[10px] tracking-widest text-[#C9A227]">
                    0{index + 1}
                  </span>

                </Link>

              ))}

            </div>


            <div className="mt-6 flex items-center gap-6 text-[10px] tracking-[0.16em] uppercase text-[#77736A]">

              {!user && (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthOpen(true);
                  }}
                >
                  Sign in
                </button>
              )}

              {user && (
                <button
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOut();
                  }}
                  className="text-sm normal-case tracking-normal font-medium text-[#1C2521]"
                >
                  Sign out
                </button>
              )}

              <Link href="/orders">
                Orders
              </Link>

            </div>

          </nav>

        </div>

      </header>


      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
      />
    </>
  );
}