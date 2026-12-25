import { createAuthClient } from "better-auth/react";
import type { InferUserFromClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

const API_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL?.trim() || "http://localhost:4000"
).replace(/\/+$/, "");

function normalizeEndpoint(endpoint: string): string {
  return endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
}

const IS_PRODUCTION = process.env.NODE_ENV === "production";

interface ApiResponse<T> {
  meta?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  success: boolean;
  data: T;
  message?: string;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Makes API requests to the backend.
 *
 * - In production (Vercel): Uses a relative path /api/...
 *   so Next.js rewrites proxy the request to the backend.
 *   Cookies are sent because the origin matches the BetterAuth cookie domain.
 * - In development (localhost): Uses the full API_URL to call the
 *   backend directly with credentials: include.
 */
export async function apiRequestWithMeta<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  const normalizedEndpoint = normalizeEndpoint(endpoint);

  let url: string;

  if (IS_PRODUCTION) {
    // Production: use relative path so Next.js rewrites proxy to backend
    url = `/api${normalizedEndpoint}`;
  } else {
    // Development: use full URL to call backend directly
    url = `${API_URL}/api${normalizedEndpoint}`;
  }

  const response = await fetch(url, {
    ...options,
    credentials: "include" as const,
    headers: {
      Accept: "application/json",
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const body = await response.text();

  let result: ApiResponse<T>;
  try {
    result = JSON.parse(body) as ApiResponse<T>;
  } catch {
    const dependencyError = body.match(
      /Cannot delete category: \d+ active listing\(s\) depend on it/,
    );
    const duplicateError = body.match(
      /Category with slug "[a-z0-9-]+" already exists/,
    );
    throw new ApiError(
      dependencyError?.[0] ||
        duplicateError?.[0] ||
        `Server returned an invalid response (${response.status}).`,
    );
  }

  if (!response.ok || !result.success) {
    throw new ApiError(
      result.error?.message ||
        result.message ||
        `Request failed with status ${response.status}.`,
      result.error?.code,
      result.error?.details,
    );
  }
  return result;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await apiRequestWithMeta<T>(endpoint, options);
  return response.data;
}
