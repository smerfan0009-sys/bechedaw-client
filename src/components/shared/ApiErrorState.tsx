"use client";

import Link from "next/link";
import { getApiErrorMessage } from "@/lib/toast";

type ApiErrorStateProps = {
  error: unknown;
  onRetry: () => void;
  fallback?: string;
  variant?: "inline" | "page";
};

export function ApiErrorState({
  error,
  onRetry,
  fallback,
  variant = "page",
}: ApiErrorStateProps) {
  const message = getApiErrorMessage(error, fallback);

  const isInline = variant === "inline";

  return (
    <div
      role="alert"
      className={`
        rounded-2xl border border-border bg-card p-6 ${isInline ? "mb-4" : ""}
      `}
    >
      <p className="text-sm text-muted-foreground">{message}</p>

      {isInline ? null : (
        <div className="flex gap-3 mt-6">
          <Link
            href="#"
            onClick={onRetry}
            className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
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
      )}
    </div>
  );
}
