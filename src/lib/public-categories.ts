import type { Category } from "@/hooks/useCategories";

export type CategoryItem = Category & { listingCount?: number };

const rawBase = (
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  process.env.NEXT_PUBLIC_SERVER_URL?.trim() ||
  "http://localhost:4000"
).replace(/\/+$/, "");

const apiBaseUrl = rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;

function extractCategories(payload: unknown): CategoryItem[] | null {
  if (Array.isArray(payload)) return payload as CategoryItem[];
  if (payload && typeof payload === "object") {
    const obj = payload as { data?: unknown; categories?: unknown };
    if (Array.isArray(obj.data)) return obj.data as CategoryItem[];
    if (Array.isArray(obj.categories)) return obj.categories as CategoryItem[];
  }
  return null;
}

export async function fetchPublicCategories(signal: AbortSignal): Promise<{
  categories: CategoryItem[];
  failed: boolean;
}> {
  try {
    const response = await fetch(`${apiBaseUrl}/categories`, {
      signal,
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return { categories: [], failed: true };
    }

    const payload: unknown = await response.json();
    const list = extractCategories(payload);
    if (!list) {
      return { categories: [], failed: true };
    }

    return { categories: list, failed: false };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { categories: [], failed: false };
    }
    return { categories: [], failed: true };
  }
}
