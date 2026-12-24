"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

export interface UseWishlistResult {
  isInWishlist: (listingId: string) => boolean;
  toggleWishlist: (listingId: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function useWishlist(): UseWishlistResult {
  const router = useRouter();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchWishlist() {
      try {
        setLoading(true);
        const result = await apiRequest<{ listings: { _id: string }[] }>("/me/wishlist");

        if (!active) return;

        const ids = result.listings?.map((l) => l._id) || [];
        setWishlistIds(ids);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load wishlist",
        );
        toast.error("Failed to load wishlist. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchWishlist();

    return () => {
      active = false;
    };
  }, []);

  const isInWishlist = (listingId: string): boolean => {
    return wishlistIds.includes(listingId);
  };

  const toggleWishlist = async (listingId: string) => {
    try {
      setLoading(true);

      if (isInWishlist(listingId)) {
        // Remove from wishlist
        await apiRequest(`/me/wishlist/${listingId}`, {
          method: "DELETE",
        });
      } else {
        // Add to wishlist
        await apiRequest("/me/wishlist", {
          method: "POST",
        });
      }

      // Refresh the wishlist to update state
      const result = await apiRequest<{ listings: { _id: string }[] }>("/me/wishlist");
      const ids = result.listings?.map((l) => l._id) || [];
      setWishlistIds(ids);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update wishlist",
      );
    } finally {
      setLoading(false);
    }
  };

  return { isInWishlist, toggleWishlist, loading, error };
}