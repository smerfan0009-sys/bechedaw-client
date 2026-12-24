"use client";

import { motion } from "framer-motion";
import { useWishlist } from "@/hooks/useWishlist";
import type { Category } from "@/hooks/useCategories";
import type { Listing } from "@/hooks/useListings";
import ListingCard from "./ListingCard";
import ListingCardSkeleton from "./ListingCardSkeleton";

const GRID =
  "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

interface ListingGridProps {
  listings: Listing[];
  categories?: Category[];
  loading?: boolean;
  skeletonCount?: number;
}

export default function ListingGrid({
  listings,
  categories = [],
  loading = false,
  skeletonCount = 4,
}: ListingGridProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();

  if (loading) {
    return (
      <div className={GRID}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      key={listings.map((l) => l._id).join()}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={GRID}
    >
      {listings.map((listing) => {
        const category = listing.categoryId;
        const categoryName =
          typeof category === "object"
            ? category?.name
            : categories.find((c) => c._id === category)?.name;

        return (
          <ListingCard
            key={listing._id}
            listing={listing}
            categoryName={categoryName}
            isSaved={isInWishlist(listing._id)}
            onToggleWishlist={() => toggleWishlist(listing._id)}
          />
        );
      })}
    </motion.div>
  );
}
