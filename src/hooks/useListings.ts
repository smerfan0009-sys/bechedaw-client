"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ApiError, apiRequestWithMeta } from "@/lib/api";
import { toast } from "@/lib/toast";

export interface Listing {
  _id: string;
  sellerId?: string;
  categoryId?: string | { _id: string; name: string } | null;
  title: string;
  description?: string;
  price: number;
  condition?: string;
  images?: string[];
  location?: string;
  status?: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const ITEMS_PER_PAGE = 16;

const FILTER_KEYS = [
  "query",
  "categoryId",
  "condition",
  "location",
  "minPrice",
  "maxPrice",
] as const;

export type ListingFilterValues = Record<
  (typeof FILTER_KEYS)[number] | "sort",
  string
>;

type PagedResponse = {
  data?: Listing[];
  total?: number;
  pages?: number;
  totalPages?: number;
};

interface Result {
  key: string;
  listings: Listing[];
  total: number;
  totalPages: number;
  error: string | null;
}

export function useListings() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const read = (key: string) => searchParams.get(key) ?? "";

  const filters: ListingFilterValues = {
    query: read("query"),
    categoryId: read("categoryId"),
    condition: read("condition"),
    location: read("location"),
    minPrice: read("minPrice"),
    maxPrice: read("maxPrice"),
    sort: read("sort") || "newest",
  };
  const page = Math.max(1, parseInt(read("page") || "1", 10) || 1);

  const apiParams = new URLSearchParams({
    page: String(page),
    limit: String(ITEMS_PER_PAGE),
    sort: filters.sort,
  });
  FILTER_KEYS.forEach((key) => {
    if (filters[key]) apiParams.set(key, filters[key]);
  });
  const queryString = apiParams.toString();

  const [retryTick, setRetryTick] = useState(0);
  const requestKey = `${queryString}#${retryTick}`;
  const [result, setResult] = useState<Result>({
    key: "",
    listings: [],
    total: 0,
    totalPages: 1,
    error: null,
  });

  useEffect(() => {
    let active = true;

    apiRequestWithMeta<Listing[] | PagedResponse>(`/listings?${queryString}`)
      .then((res) => {
        if (!active) return;

        const payload = res?.data;
        const isArrayPayload = Array.isArray(payload);
        const body: PagedResponse = isArrayPayload
          ? { data: payload }
          : (payload ?? {});

        const listings = Array.isArray(body.data) ? body.data : [];
        const total = res?.meta?.total ?? body.total ?? listings.length;
        const totalPages = Math.max(
          1,
          res?.meta?.pages ?? body.pages ?? body.totalPages ?? 1,
        );

        setResult({
          key: requestKey,
          listings,
          total,
          totalPages,
          error: null,
        });
      })
      .catch((err) => {
        if (!active) return;

        const isUnauthorized =
          err instanceof ApiError &&
          (err.code === "UNAUTHORIZED" || /401/.test(err.message));

        const message = isUnauthorized
          ? "Listings require sign-in on the server."
          : err instanceof Error
            ? err.message
            : "Failed to load listings";

        setResult({
          key: requestKey,
          listings: [],
          total: 0,
          totalPages: 1,
          error: message,
        });

        if (!isUnauthorized) {
          toast.error("Failed to load listings. Please try again.");
        }
      });

    return () => {
      active = false;
    };
  }, [queryString, requestKey]);

  const toUrl = (params: URLSearchParams) => {
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const updateFilters = (
    updates: Partial<ListingFilterValues>,
    replace = false,
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      const trimmed = value?.trim() ?? "";
      if (trimmed) params.set(key, trimmed);
      else params.delete(key);
    });
    params.delete("page");
    router[replace ? "replace" : "push"](toUrl(params), { scroll: false });
  };

  const setPage = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next > 1) params.set("page", String(next));
    else params.delete("page");
    router.push(toUrl(params));
  };

  const loading = result.key !== requestKey;

  return {
    filters,
    page,
    listings: result.listings,
    total: result.total,
    totalPages: result.totalPages,
    loading,
    error: loading ? null : result.error,
    activeFilterCount: FILTER_KEYS.filter((key) => filters[key]).length,
    updateFilters,
    setPage,
    resetAll: () => router.push(pathname, { scroll: false }),
    retry: () => setRetryTick((tick) => tick + 1),
  };
}
