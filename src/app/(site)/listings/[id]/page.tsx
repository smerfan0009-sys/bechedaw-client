"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Listing {
  _id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  description: string;
  price: number;
  condition: "new" | "used" | "refurbished";
  images: string[];
  location: string;
  status: "pending" | "approved" | "rejected";
  isFeatured: boolean;
  isActive?: boolean;
  rejectionReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export default function ListingDetails() {
  const params = useParams<{ id?: string }>();
  const listingId = params?.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchListing = async () => {
      setLoading(true);
      setError(null);

      if (!listingId) {
        if (mounted) {
          setError("Listing ID is required");
          setLoading(false);
          toast.error("Listing not found.");
        }
        return;
      }

      try {
        const data = await apiRequest<Listing>(`/listings/${listingId}`);

        if (mounted) {
          setListing(data);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load listing"
          );
          toast.error("Failed to load listing. Please try again.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchListing();

    return () => {
      mounted = false;
    };
  }, [listingId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="w-80 h-auto" />
      </div>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => window.location.reload()} />;
  }

  if (!listing) {
    return <div className="py-12 text-center"><p>Listing not found.</p></div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <Card>
        {listing.images?.length > 0 && (
          <div className="rounded-t-xl h-48 w-full object-cover">
            {listing.images[0]}
          </div>
        )}
        <CardContent>
          <CardTitle className="text-2xl font-bold mb-2">{listing.title}</CardTitle>
          <CardDescription className="text-muted-foreground mb-4">
            {listing.description}
          </CardDescription>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="text-sm text-muted-foreground">Price</div>
              <div className="text-2xl font-medium">${listing.price}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Condition</div>
              <div className="text-xl font-medium">{listing.condition}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Location</div>
              <div>{listing.location}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Status</div>
              <span
                className={cn(
                  "px-2 py-1 rounded text-xs font-medium",
                  listing.status === "approved"
                    ? "bg-primary/10 text-primary"
                    : listing.status === "rejected"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-warning/10 text-warning"
                )}
              >
                {listing.status}
              </span>
            </div>
          </div>

          {listing.rejectionReason && (
            <p className="mt-4 text-sm text-muted-foreground">
              Rejection reason: {listing.rejectionReason}
            </p>
          )}

          <div className="mt-6">
            <Button
              variant="default"
              onClick={() => {
                toast.info("Feature coming soon!");
              }}
            >
              Contact Seller
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
