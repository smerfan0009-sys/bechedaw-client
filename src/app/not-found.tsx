"use client";

import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-white dark:bg-black py-20">
      <main className="flex flex-col items-center gap-6 max-w-xl mx-auto">
        <h1 className="text-5xl font-extrabold tracking-tight text-black dark:text-white">
          404 - Page Not Found
        </h1>

        <p className="text-lg leading-relaxed text-gray-600 dark:text-gray-400">
          The page you&apos;re looking for doesn&apos;t exist. It may have been moved or removed.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/"
            className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-black hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
          >
            Return to Homepage
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Browse Listings
          </Link>
        </div>
      </main>
    </div>
  );
}