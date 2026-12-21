
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  MapPin,
  PackageOpen,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { apiRequest } from "@/lib/api";

interface WishlistListing {
  _id: string;
  title: string;
  description?: string;
  images?: string[];
  price: number;
  condition?: string;
  location?: string;
  status: string;
  createdAt?: string;
}

interface WishlistResponse {
  listings: WishlistListing[];
  total: number;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatCondition(condition?: string) {
  if (!condition) return "Condition not specified";

  return condition
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function isAvailable(status: string) {
  return status === "active" || status === "approved";
}

export default function WishlistPage() {
  const [listings, setListings] = useState<WishlistListing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadWishlist = useCallback(async () => {
    setError("");

    try {
      const result = await apiRequest<WishlistResponse>(
        "/users/me/wishlist",
      );

      setListings(result.listings ?? []);
      setTotal(result.total ?? 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your wishlist.",
      );
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchWishlist() {
      try {
        const result = await apiRequest<WishlistResponse>(
          "/users/me/wishlist",
        );

        if (!active) return;

        setListings(result.listings ?? []);
        setTotal(result.total ?? 0);
        setError("");
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your wishlist.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchWishlist();

    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(listingId: string) {
    setRemovingId(listingId);
    setError("");

    try {
      await apiRequest(`/users/me/wishlist/${listingId}`, {
        method: "DELETE",
      });

      setListings((current) =>
        current.filter((listing) => listing._id !== listingId),
      );

      setTotal((current) => Math.max(0, current - 1));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove listing from wishlist.",
      );
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded bg-muted" />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border"
            >
              <div className="aspect-[4/3] animate-pulse bg-muted" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Heart className="size-4 text-rose-500" />
            Your saved items
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Wishlist
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Keep track of the items you love and want to buy later.
          </p>
        </div>

        <div className="flex w-fit items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-rose-500/10">
            <Heart className="size-5 text-rose-500" />
          </div>

          <div>
            <p className="text-xl font-bold">{total}</p>
            <p className="text-xs text-muted-foreground">Saved items</p>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-destructive">{error}</p>

          <button
            onClick={() => {
              setLoading(true);
              void loadWishlist().finally(() => setLoading(false));
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground"
          >
            <RefreshCw className="size-4" />
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!error && listings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center"
        >
          <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-rose-500/10">
            <PackageOpen className="size-8 text-rose-500" />
          </div>

          <h2 className="text-xl font-semibold">Your wishlist is empty</h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Save interesting listings while browsing. You can come back here
            whenever you are ready to buy.
          </p>

          <Link
            href="/listings"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Browse listings
            <ArrowRight className="size-4" />
          </Link>
        </motion.div>
      ) : (
        listings.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing, index) => {
              const available = isAvailable(listing.status);
              const image = listing.images?.[0];

              return (
                <motion.article
                  key={listing._id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    {image ? (
                      <img
                        src={image}
                        alt={listing.title}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center">
                        <PackageOpen className="size-12 text-muted-foreground/40" />
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${available
                          ? "bg-emerald-500/90 text-white"
                          : "bg-zinc-800/90 text-white"
                        }`}
                    >
                      {available ? "Available" : "Unavailable"}
                    </span>

                    <button
                      type="button"
                      onClick={() => void handleRemove(listing._id)}
                      disabled={removingId === listing._id}
                      aria-label={`Remove ${listing.title} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 text-rose-500 shadow-sm backdrop-blur transition hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removingId === listing._id ? (
                        <RefreshCw className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </button>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 p-4">
                    <div>
                      <Link
                        href={`/listings/${listing._id}`}
                        className="line-clamp-1 font-semibold transition-colors hover:text-primary"
                      >
                        {listing.title}
                      </Link>

                      <p className="mt-2 text-xl font-bold text-primary">
                        {formatPrice(listing.price)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {listing.condition && (
                        <span className="rounded-md bg-muted px-2.5 py-1">
                          {formatCondition(listing.condition)}
                        </span>
                      )}

                      {listing.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          <span className="line-clamp-1">
                            {listing.location}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => void handleRemove(listing._id)}
                        disabled={removingId === listing._id}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-rose-500 disabled:opacity-50"
                      >
                        <Trash2 className="size-4" />
                        Remove
                      </button>

                      <Link
                        href={`/listings/${listing._id}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                      >
                        View listing
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
