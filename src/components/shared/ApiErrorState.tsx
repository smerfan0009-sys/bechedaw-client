"use client";

import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/lib/toast";
import Link from "next/link";

type ApiErrorStateProps = {
  error: unknown;
  onRetry: () => void;
  fallback?: string;
};

export function ApiErrorState({ error, onRetry, fallback }: ApiErrorStateProps) {
  const message = getApiErrorMessage(error, fallback);

  return (
    <div
      role="alert"
      className="rounded-2xl border border-border bg-card p-6"
    >
      <p className="text-sm text-muted-foreground">{message}</p>

      <div className="flex gap-3 mt-6">
        <Link
          href="#"
          onClick={onRetry}
          className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-black hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Retry
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Return to Homepage
        </Link>
      </div>
    </div>
  );
}