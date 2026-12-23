"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { usePathname, useRouter as useClientRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ListingCardProps {
  listing: any;
  onViewDetails?: (id: string) => void;
}

export function ListingCard({ listing, onViewDetails }: ListingCardProps) {
  const router = useClientRouter();
  const pathname = usePathname();

  const handleViewDetails = (id: string) => {
    router.push(`/listings/${id}`);
  };

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      {listing.images?.length > 0 && (
        <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="object-cover w-full h-full transition-opduration-300 duration-500 ease-out hover:opacity-90"
          />
        </div>
      )}
      <CardContent className="flex-1 p-4">
        <CardTitle className="line-clamp-2 text-sm font-medium">
          {listing.title}
        </CardTitle>
        <p className="mt-2 text-xs text-muted-foreground line-clamp-3">
          {listing.description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-medium">${listing.price}</span>
          <span className="text-xs text-muted-foreground">
            {listing.condition}
          </span>
        </div>
        {listing.location && (
          <p className="mt-2 text-xs text-muted-foreground">
            {listing.location}
          </p>
        )}
        {/* Category badge */}
        {listing.category && (
          <Badge
            key={listing.category._id || listing.category}
            variant="secondary"
            className="text-xs py-1 px-2"
          >
            {listing.category.name || listing.category}
          </Badge>
        )}
        <div className="mt-4">
          {onViewDetails
            ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewDetails(listing._id)}
              >
                View Details
              </Button>
            )
            : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/listings/${listing._id}`)}
              >
                View Details
              </Button>
            )}
        </div>
      </CardContent>
    </Card>
  );
}