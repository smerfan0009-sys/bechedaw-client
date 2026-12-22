"use client";

import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-white dark:bg-black py-20">
      <main className="flex flex-col items-center gap-6 max-w-xl mx-auto">
        <h1 className="text-5xl font-extrabold tracking-tight text-black dark:text-white">
          Unauthorized Access
        </h1>

        <p className="text-lg leading-relaxed text-gray-600 dark:text-gray-400">
          You don&apos;t have permission to view this page. This may be because:
        </p>

        <ul className="flex flex-col sm:flex-row gap-4 text-sm text-gray-600 dark:text-gray-400">
          <li>• Your session has expired</li>
          <li>• Your account role doesn&apos;t allow access to this area</li>
          <li>• You&apos;re trying to access an admin route as a buyer or seller</li>
        </ul>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/"
            className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-black hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
          >
            Return to Homepage
          </Link>

          <Link
            href="/dashboard/user"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-black hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Go to my dashboard
          </Link>

          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Sign in with another account
          </Link>
        </div>
      </main>
    </div>
  );
}