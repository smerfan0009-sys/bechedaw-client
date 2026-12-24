"use client";

import { Suspense } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Sparkles } from "lucide-react";

import ListingFilters from "@/components/listing/ListingFilters";
import ListingGrid from "@/components/listing/ListingGrid";
import Pagination from "@/components/listing/Pagination";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/hooks/useCategories";
import { ITEMS_PER_PAGE, useListings } from "@/hooks/useListings";

function BrowseListingsContent() {
  const categories = useCategories();
  const {
    filters,
    page,
    listings,
    total,
    totalPages,
    loading,
    error,
    activeFilterCount,
    updateFilters,
    setPage,
    resetAll,
    retry,
  } = useListings();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-gradient-to-b from-muted/40 via-background to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col gap-6 pb-8 border-b border-border/60"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <Badge
                  variant="secondary"
                  className="w-fit gap-1.5 px-3 py-1 text-xs font-medium"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Bechedaw Marketplace
                </Badge>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  Browse Listings
                </h1>
                <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">
                  Search by title or description, filter by category, price,
                  condition, and location, or sort by popularity.
                </p>
              </div>

              {!loading && !error && (
                <div className="text-sm text-muted-foreground bg-muted/60 px-4 py-2 rounded-full border border-border/50 w-fit">
                  Showing{" "}
                  <span className="font-semibold text-foreground">
                    {listings.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-foreground">{total}</span>{" "}
                  results
                </div>
              )}
            </div>

            <ListingFilters
              categories={categories}
              filters={filters}
              activeCount={activeFilterCount}
              onChange={updateFilters}
              onReset={resetAll}
            />
          </motion.div>

          <div className="pt-8">
            {error ? (
              <ErrorState error={error} onRetry={retry} />
            ) : !loading && listings.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-12"
              >
                <EmptyState
                  title="No matching listings found"
                  description="Try broadening your price range, clearing a filter, or searching with different keywords."
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetAll}
                      className="rounded-xl"
                    >
                      Reset All Filters
                    </Button>
                  }
                />
              </motion.div>
            ) : (
              <div className="space-y-12">
                <ListingGrid
                  listings={listings}
                  categories={categories}
                  loading={loading}
                  skeletonCount={ITEMS_PER_PAGE}
                />
                {!loading && (
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default function BrowseListings() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-14 space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <ListingGrid listings={[]} loading />
        </div>
      }
    >
      <BrowseListingsContent />
    </Suspense>
  );
}
