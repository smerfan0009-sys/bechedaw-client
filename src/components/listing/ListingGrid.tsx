"use client";

import { cn } from "@/lib/utils";
import { ListingCard } from "./ListingCard";

interface ListingGridProps {
  listings: any[];
  onViewDetails?: (id: string) => void;
  className?: string;
}

export function ListingGrid({
  listings,
  onViewDetails,
  className,
}: ListingGridProps) {
  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6", className)}>
      {listings.map((listing) => (
        <ListingCard
          key={listing._id}
          listing={listing}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}