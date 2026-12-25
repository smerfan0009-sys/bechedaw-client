
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    MessageCircle,
    Quote,
    RefreshCw,
    ShoppingBag,
    Sparkles,
    Star,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

interface Review {
    _id: string;
    reviewerName?: string;
    listingTitle?: string;
    rating: number;
    comment?: string;
    createdAt?: string;
}

type ReviewsResponse =
    | Review[]
    | {
        data?: Review[];
        reviews?: Review[];
    };

function getInitials(name?: string) {
    if (!name?.trim()) return "BC";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
}

function formatReviewDate(value?: string) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

function getAvatarStyle(name?: string) {
    const colors = [
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
        "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
        "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-400",
        "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400",
        "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-400",
    ];

    const index = (name?.charCodeAt(0) || 0) % colors.length;

    return colors[index];
}

export default function Testimonials() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;

        async function loadReviews() {
            setLoading(true);
            setError(false);

            try {
                const response = await apiRequest<ReviewsResponse>(
                    "/reviews?page=1&limit=6"
                );

                const list = Array.isArray(response)
                    ? response
                    : response?.data ?? response?.reviews ?? [];

                const latestReviews = list
                    .filter(
                        (review) =>
                            review.comment?.trim() &&
                            Number.isFinite(review.rating) &&
                            review.rating >= 1 &&
                            review.rating <= 5
                    )
                    .sort((a, b) => {
                        const dateA = new Date(a.createdAt || 0).getTime();
                        const dateB = new Date(b.createdAt || 0).getTime();

                        return dateB - dateA;
                    })
                    .slice(0, 6);

                if (active) {
                    setReviews(latestReviews);
                }
            } catch {
                if (active) {
                    setError(true);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadReviews();

        return () => {
            active = false;
        };
    }, [refreshKey]);

    return (
        <section className="relative overflow-hidden bg-[#f8faf9] py-20 transition-colors duration-300 dark:bg-zinc-950 sm:py-24 lg:py-28">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-200/20 blur-[110px] dark:bg-emerald-500/5" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-teal-200/20 blur-[110px] dark:bg-teal-500/5" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section heading */}
                <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold tracking-widest text-emerald-700 shadow-sm dark:border-emerald-900/60 dark:bg-zinc-900 dark:text-emerald-400">
                        <MessageCircle className="h-4 w-4" />
                        REAL COMMUNITY FEEDBACK
                    </div>

                    <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-5xl">
                        What Our{" "}
                        <span className="text-emerald-600 dark:text-emerald-400">
                            Customers Say
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-500 dark:text-zinc-400 sm:text-base">
                        Real experiences from our community. See what buyers
                        think about their marketplace experience on Bechedaw.
                    </p>
                </div>

                {/* Loading skeleton */}
                {loading && (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse rounded-[28px] border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-7"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-800" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 w-28 rounded bg-zinc-100 dark:bg-zinc-800" />
                                        <div className="h-3 w-20 rounded bg-zinc-100 dark:bg-zinc-800" />
                                    </div>
                                </div>

                                <div className="mt-7 h-4 w-32 rounded bg-zinc-100 dark:bg-zinc-800" />
                                <div className="mt-5 space-y-3">
                                    <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800" />
                                    <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800" />
                                    <div className="h-3 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error state */}
                {!loading && error && (
                    <div
                        role="alert"
                        className="rounded-[28px] border border-red-200 bg-white px-6 py-12 text-center dark:border-red-900/40 dark:bg-zinc-900"
                    >
                        <MessageCircle className="mx-auto h-10 w-10 text-red-400" />

                        <h3 className="mt-4 font-bold text-zinc-900 dark:text-white">
                            Unable to load customer reviews
                        </h3>

                        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                            Please try again in a moment.
                        </p>

                        <button
                            type="button"
                            onClick={() => setRefreshKey((value) => value + 1)}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && reviews.length === 0 && (
                    <div className="rounded-[28px] border border-zinc-200 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                            <MessageCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-5 font-bold text-zinc-900 dark:text-white">
                            Your feedback matters!
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                            Customer experiences will appear here as our
                            community shares more reviews.
                        </p>
                    </div>
                )}

                {/* Review cards */}
                {!loading && !error && reviews.length > 0 && (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {reviews.map((review) => {
                            const reviewer =
                                review.reviewerName?.trim() ||
                                "Community member";

                            return (
                                <article
                                    key={review._id}
                                    className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-zinc-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-950/5 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800 dark:hover:shadow-emerald-950/20 sm:p-7"
                                >
                                    {/* Decorative quote */}
                                    <div className="absolute -right-3 -top-3 text-emerald-50 transition-transform duration-500 group-hover:rotate-12 dark:text-emerald-950/60">
                                        <Quote
                                            className="h-24 w-24"
                                            strokeWidth={1.2}
                                        />
                                    </div>

                                    {/* Reviewer details */}
                                    <div className="relative flex items-center gap-3">
                                        <div
                                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${getAvatarStyle(review.reviewerName)}`}
                                        >
                                            {getInitials(review.reviewerName)}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                                                {reviewer}
                                            </h3>

                                            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                                Bechedaw customer
                                            </p>
                                        </div>

                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-500 group-hover:text-white dark:bg-emerald-950/50 dark:text-emerald-400">
                                            <Quote className="h-4 w-4" />
                                        </div>
                                    </div>

                                    {/* Rating */}
                                    <div className="relative mt-7 flex items-center justify-between gap-3">
                                        <div
                                            className="flex items-center gap-1"
                                            aria-label={`${review.rating} out of 5 stars`}
                                        >
                                            {Array.from({ length: 5 }).map(
                                                (_, index) => (
                                                    <Star
                                                        key={index}
                                                        className={`h-4 w-4 ${index < review.rating
                                                            ? "fill-amber-400 text-amber-400"
                                                            : "fill-zinc-100 text-zinc-200 dark:fill-zinc-800 dark:text-zinc-700"
                                                            }`}
                                                    />
                                                )
                                            )}
                                        </div>

                                        <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                                            {review.rating}.0 / 5
                                        </span>
                                    </div>

                                    {/* Review comment */}
                                    <blockquote className="relative mt-5 flex-1">
                                        <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                                            &ldquo;{review.comment}&rdquo;
                                        </p>
                                    </blockquote>

                                    {/* Listing details */}
                                    <div className="mt-7 flex items-center justify-between gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                                                <ShoppingBag className="h-4 w-4" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                                                    Reviewed listing
                                                </p>
                                                <p className="mt-0.5 truncate text-xs font-bold text-zinc-700 dark:text-zinc-300">
                                                    {review.listingTitle ||
                                                        "Marketplace listing"}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="shrink-0 text-[11px] font-medium text-zinc-400">
                                            {formatReviewDate(review.createdAt)}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Bottom CTA */}
                {!loading && !error && reviews.length > 0 && (
                    <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-[28px] border border-emerald-100 bg-emerald-50/70 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/20 sm:flex-row sm:p-8">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                                <Sparkles className="h-6 w-6" />
                            </div>

                            <div>
                                <h3 className="font-bold text-zinc-900 dark:text-white">
                                    Be part of our community!
                                </h3>
                                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                                    Discover great deals and share your experience.
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/listings"
                            className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 sm:w-fit"
                        >
                            Explore Marketplace
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
