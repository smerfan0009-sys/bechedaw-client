
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  AlertCircle,
  CalendarDays,
  MessageSquareText,
  RefreshCw,
  ShoppingBag,
  Star,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface MyReviewsResponse {
  reviews: Review[];
  total: number;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`size-4 ${index < rating
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
            }`}
        />
      ))}
      <span className="ml-1 text-sm font-semibold text-foreground">
        {rating}/5
      </span>
    </div>
  );
}

function ReviewSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-4 w-32 rounded bg-muted" />
            <div className="h-4 w-24 rounded bg-muted" />
          </div>
          <div className="mt-5 h-4 w-28 rounded bg-muted" />
          <div className="mt-4 h-3 w-full rounded bg-muted" />
          <div className="mt-2 h-3 w-3/4 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result =
        await apiRequest<MyReviewsResponse>("/reviews/me");

      setReviews(result.reviews ?? []);
      setTotal(result.total ?? 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your reviews.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const fetchReviews = async () => {
      setLoading(true);
      setError("");

      try {
        const result =
          await apiRequest<MyReviewsResponse>("/reviews/me");

        if (!active) return;

        setReviews(result.reviews ?? []);
        setTotal(result.total ?? 0);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your reviews.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchReviews();

    return () => {
      active = false;
    };
  }, []);

  const averageRating =
    reviews.length > 0
      ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      ).toFixed(1)
      : "0.0";

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <span>Dashboard</span>
              <span>/</span>
              <span className="text-foreground">My Reviews</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              My Reviews
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Manage and revisit the feedback you have shared.
            </p>
          </div>

          <button
            type="button"
            onClick={loadReviews}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </motion.div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Reviews
                </p>
                <p className="mt-2 text-3xl font-bold text-foreground">
                  {loading ? "—" : total}
                </p>
              </div>

              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquareText className="size-5" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Average Rating
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <p className="text-3xl font-bold text-foreground">
                    {loading ? "—" : averageRating}
                  </p>
                  <Star className="size-5 fill-amber-400 text-amber-400" />
                </div>
              </div>

              <div className="flex size-11 items-center justify-center rounded-xl bg-amber-400/10 text-amber-500">
                <Star className="size-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Your feedback
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Reviews you have submitted for completed orders.
              </p>
            </div>

            {!loading && !error && (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {total} {total === 1 ? "review" : "reviews"}
              </span>
            )}
          </div>

          {loading ? (
            <ReviewSkeleton />
          ) : error ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="size-6" />
              </div>

              <h3 className="mt-4 font-semibold text-foreground">
                Could not load reviews
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {error}
              </p>

              <button
                type="button"
                onClick={loadReviews}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
              >
                <RefreshCw className="size-4" />
                Try again
              </button>
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <MessageSquareText className="size-7" />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-foreground">
                No reviews yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                You have not submitted any reviews. Once an order is
                delivered, you can share your experience with the seller.
              </p>

              <Link
                href="/dashboard/user/orders"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                <ShoppingBag className="size-4" />
                View my orders
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review, index) => (
                <motion.article
                  key={review._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/30 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-2">
                      <RatingStars rating={review.rating} />

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          Order
                        </span>
                        <span className="font-mono">
                          #{review.orderId.slice(-8).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="size-4" />
                      {formatDate(review.createdAt)}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
                      {review.comment}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="text-xs text-muted-foreground">
                      Review ID: {review._id.slice(-8)}
                    </span>

                    <Link
                      href={`/dashboard/user/orders/${review.orderId}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary transition hover:gap-2"
                    >
                      View order
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      </div>
    </MotionConfig>
  );
}
