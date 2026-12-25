
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
    ArrowRight,
    RefreshCw,
    Sparkles,
    Star,
    TrendingUp,
} from "lucide-react";

import ListingGrid from "@/components/listing/ListingGrid";
import { useCategories } from "@/hooks/useCategories";
import { useListings } from "@/hooks/useListings";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type Listing = ReturnType<typeof useListings>["listings"][number];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractListings(payload: unknown): unknown[] {
    if (Array.isArray(payload)) return payload;

    if (!isRecord(payload)) return [];

    const data = payload.data;

    if (Array.isArray(data)) return data;

    if (isRecord(data)) {
        for (const key of ["listings", "items", "results", "data"]) {
            if (Array.isArray(data[key])) {
                return data[key];
            }
        }
    }

    for (const key of ["listings", "items", "results"]) {
        if (Array.isArray(payload[key])) {
            return payload[key];
        }
    }

    return [];
}

function FeaturedListingsSkeleton() {
    return (
        <section className="w-full py-16 md:py-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-10 space-y-4">
                    <Skeleton className="h-7 w-36 rounded-full" />
                    <Skeleton className="h-10 w-72 max-w-full" />
                    <Skeleton className="h-5 w-full max-w-lg" />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="overflow-hidden rounded-2xl border border-border/60 bg-card p-3"
                        >
                            <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                            <div className="space-y-3 p-2 pt-4">
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-1/2" />
                                <div className="flex justify-between pt-2">
                                    <Skeleton className="h-6 w-24" />
                                    <Skeleton className="h-9 w-24 rounded-lg" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function FeaturedListingsContent() {
    const categories = useCategories();

    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);


    const fetchFeaturedListings = useCallback(async (signal: AbortSignal) => {
        try {
            const serverUrl = (
                process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"
            ).replace(/\/$/, "");

            const params = new URLSearchParams({
                isFeatured: "true",
                status: "approved",
                page: "1",
                limit: "8",
            });

            const response = await fetch(
                `${serverUrl}/api/listings?${params.toString()}`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    headers: {
                        Accept: "application/json",
                    },
                    signal,
                }
            );

            if (!response.ok) {
                throw new Error(
                    `Unable to load featured listings (${response.status}).`
                );
            }

            const payload: unknown = await response.json();
            const results = extractListings(payload);

            const featured = results.filter((item) => {
                return (
                    isRecord(item) &&
                    item.isFeatured === true &&
                    item.status === "approved"
                );
            });

            if (!signal.aborted) {
                setListings(featured as Listing[]);
                setError(null);
            }
        } catch (err) {
            if (err instanceof Error && err.name === "AbortError") {
                return;
            }

            if (!signal.aborted) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong while loading featured listings."
                );
                setListings([]);
            }
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        const timeoutId = window.setTimeout(() => {
            void fetchFeaturedListings(controller.signal);
        }, 0);

        return () => {
            window.clearTimeout(timeoutId);
            controller.abort();
        };
    }, [fetchFeaturedListings, retryCount]);


    const handleRetry = () => {
        setRetryCount((previous) => previous + 1);
    };

    return (
        <MotionConfig reducedMotion="user">
            <section
                id="featured-listings"
                className="relative isolate w-full overflow-hidden bg-gradient-to-b from-muted/40 via-background to-muted/20 py-16 md:py-24"
            >
                {/* Decorative background */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-32 top-10 -z-10 h-80 w-80 rounded-full bg-primary/5 blur-3xl"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-32 bottom-0 -z-10 h-80 w-80 rounded-full bg-blue-500/5 blur-3xl"
                />

                <div className="container mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Heading */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                        className="mb-10 flex flex-col justify-between gap-6 border-b border-border/60 pb-8 md:flex-row md:items-end"
                    >
                        <div className="max-w-2xl space-y-4">
                            <Badge
                                variant="secondary"
                                className="gap-2 rounded-full border border-primary/10 px-3 py-1.5 text-primary"
                            >
                                <Sparkles className="h-4 w-4" />
                                Handpicked for you
                            </Badge>

                            <div className="space-y-3">
                                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                                    Discover Our{" "}
                                    <span className="text-primary">Featured</span> Finds
                                </h2>

                                <p className="max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                                    Great products, amazing deals, and trusted community
                                    sellers. Discover something special at Bechedaw.
                                </p>
                            </div>

                            {!loading && !error && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <TrendingUp className="h-4 w-4 text-primary" />
                                    <span>
                                        Discover{" "}
                                        <strong className="font-semibold text-foreground">
                                            {listings.length}
                                        </strong>{" "}
                                        featured {listings.length === 1 ? "listing" : "listings"}
                                    </span>
                                </div>
                            )}
                        </div>

                        <Button

                            variant="outline"
                            className="group w-fit shrink-0 rounded-xl px-5 transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                            <Link href="/listings">
                                Explore Marketplace
                                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </Button>
                    </motion.div>

                    {/* Featured badge and listing count */}
                    {!loading && !error && listings.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mb-6 flex items-center justify-between"
                        >
                            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                Community highlights
                            </div>

                            <span className="text-xs font-medium text-muted-foreground">
                                Showing {listings.length} results
                            </span>
                        </motion.div>
                    )}

                    {/* Loading */}
                    {loading && (
                        <ListingGrid
                            listings={[]}
                            categories={categories}
                            loading={true}
                            skeletonCount={4}
                        />
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center rounded-3xl border border-border/60 bg-card/70 px-6 py-14 text-center shadow-sm"
                        >
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10">
                                <RefreshCw className="h-6 w-6 text-destructive" />
                            </div>

                            <h3 className="text-lg font-bold">
                                Unable to load featured listings
                            </h3>

                            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                                {error}
                            </p>

                            <Button
                                onClick={handleRetry}
                                className="mt-6 rounded-xl"
                            >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Try Again
                            </Button>
                        </motion.div>
                    )}

                    {/* Empty state */}
                    {!loading && !error && listings.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center"
                        >
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                                <Sparkles className="h-8 w-8 text-primary" />
                            </div>

                            <h3 className="text-xl font-bold">
                                Something exciting is coming!
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                                We don&apos;t have any featured products to show right now.
                                Explore our marketplace and discover other great deals.
                            </p>

                            <Button className="mt-6 rounded-xl">
                                <Link href="/listings">
                                    Explore Listings
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </motion.div>
                    )}

                    {/* Listings */}
                    {!loading && !error && listings.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="relative"
                        >
                            <ListingGrid
                                listings={listings}
                                categories={categories}
                                loading={false}
                                skeletonCount={4}
                            />
                        </motion.div>
                    )}

                    {/* Bottom CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="mt-12 overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 sm:p-8"
                    >
                        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
                                    Have something to sell?
                                </h3>

                                <p className="max-w-lg text-sm leading-6 text-muted-foreground">
                                    Turn your unused items into extra cash. Reach buyers in
                                    your community with Bechedaw.
                                </p>
                            </div>

                            <Button

                                className="group shrink-0 rounded-xl px-6"
                            >
                                <Link href="/dashboard/seller">
                                    Start Selling
                                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </Link>
                            </Button>
                        </div>
                    </motion.div>

                </div>
            </section>
        </MotionConfig>
    );
}

export default function FeaturedListings() {
    return (
        <FeaturedListingsContent />
    );
}
