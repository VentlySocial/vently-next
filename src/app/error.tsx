"use client"

import Link from "next/link";

export default function ErrorPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-950 px-4">
      <div className="max-w-md w-full flex flex-col items-center gap-6">
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" className="mb-2">
          <circle cx="32" cy="32" r="32" fill="#18181b" />
          <path d="M32 18v20" stroke="#f87171" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="32" cy="44" r="2.5" fill="#f87171"/>
        </svg>
        <h1 className="text-2xl font-bold text-white text-center">Something went wrong</h1>
        <p className="text-neutral-400 text-center">
          Sorry, an unexpected error has occurred. Please try refreshing the page or return to the homepage.
        </p>
        <Link
          href="/"
          className="inline-flex items-center px-4 py-2 rounded-md bg-white text-neutral-950 font-medium shadow hover:bg-neutral-100 transition"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
