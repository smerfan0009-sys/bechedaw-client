"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

export interface UseWishlistResult {
  isInWishlist: (listingId: string) => boolean;
  toggleWishlist: (listingId: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

interface WishlistEntry {
  _id?: string;
  id?: string;
  listingId?: string;
}

type WishlistResponse =
  | { listings?: WishlistEntry[]; items?: WishlistEntry[] }
  | WishlistEntry[];

function extractWishlistIds(payload: WishlistResponse): string[] {
  const rawList = Array.isArray(payload)
    ? payload
    : (payload.listings ?? payload.items ?? []);

  return rawList
    .map((entry) => entry.listingId ?? entry._id ?? entry.id ?? "")
    .filter(Boolean);
}

export function useWishlist(): UseWishlistResult {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWishlistIds = useCallback(async () => {
    const result = await apiRequest<WishlistResponse>("/me/wishlist");
    return extractWishlistIds(result);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        setLoading(true);
        const ids = await fetchWishlistIds();
        if (!active) return;

        setWishlistIds(ids);
        setError(null);
      } catch (err) {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : "Failed to load wishlist";
        setError(message);
        toast.error("Failed to load wishlist. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWishlist();

    return () => {
      active = false;
    };
  }, [fetchWishlistIds]);

  const isInWishlist = useCallback(
    (listingId: string): boolean => wishlistIds.includes(listingId),
    [wishlistIds],
  );

  const toggleWishlist = useCallback(
    async (listingId: string) => {
      const currentlySaved = wishlistIds.includes(listingId);

      setWishlistIds((prev) =>
        currentlySaved
          ? prev.filter((id) => id !== listingId)
          : prev.includes(listingId)
            ? prev
            : [...prev, listingId],
      );

      try {
        setLoading(true);

        if (currentlySaved) {
          await apiRequest(`/me/wishlist/${listingId}`, {
            method: "DELETE",
          });
          toast.success("Removed from wishlist.");
        } else {
          await apiRequest(`/me/wishlist/${listingId}`, {
            method: "POST",
          });
          toast.success("Saved to wishlist.");
        }

        const freshIds = await fetchWishlistIds();
        setWishlistIds(freshIds);
        setError(null);
      } catch (err) {
        setWishlistIds((prev) =>
          currentlySaved
            ? prev.includes(listingId)
              ? prev
              : [...prev, listingId]
            : prev.filter((id) => id !== listingId),
        );

        const message =
          err instanceof Error ? err.message : "Failed to update wishlist";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [fetchWishlistIds, wishlistIds],
  );

  return { isInWishlist, toggleWishlist, loading, error };
}
