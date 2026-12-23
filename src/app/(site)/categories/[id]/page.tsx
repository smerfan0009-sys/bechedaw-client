"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  condition: "new" | "used" | "refurbished";
  images: string[];
  location: string;
  status: string;
  createdAt: Date;
}

interface Category {
  _id: string;
  slug: string;
  name: string;
  image: string;
  isActive: boolean;
}

export default function CategoryPage() {
  const router = useRouter();
  const categoryId = (router as any).query?.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      if (!categoryId) {
        if (mounted) {
          setError("Category ID is required");
          toast.error("Category not found.");
        }
        return;
      }

      try {
        // Fetch category details by ID
        const catData = await apiRequest<Category>(`/categories/${categoryId}`);

        if (mounted) {
          setCategory(catData);
        }

        // Fetch listings in this category
        const listingsData = await apiRequest<
          {
            data: Listing[];
            total: number;
            page: number;
            pages: number;
          }
        >(`/listings?category=${catData.slug}`);

        if (mounted) {
          setListings(listingsData.data);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load category"
          );
          toast.error("Failed to load category. Please try again.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [categoryId]);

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

  if (!category) {
    return <div className="py-12 text-center"><p>Category not found.</p></div>;
  }

  return (
    <div className="py-12">
      <div className="max-w-2xl mx-auto">
        {/* Category header image */}
        {category.image && (
          <div
            className="rounded-t-xl h-48 w-full overflow-hidden mb-6 bg-gray-200 dark:bg-gray-700"
          >
            <img
              src={category.image}
              alt={category.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <h1 className="text-3xl font-bold mb-4">{category.name}</h1>

        {/* Listings grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.length === 0 && (
            <EmptyState
              title="No listings in this category"
              description="This category doesn't have any active listings yet."
            />
          )}
          {listings.map((listing) => (
            <Card
              key={listing._id}
              className="hover:shadow-lg transition-shadow"
            >
              {listing.images?.length > 0 && (
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="h-48 w-full object-cover rounded-t-xl"
                />
              )}
              <CardContent>
                <CardTitle className="line-clamp-2">
                  <Link
                    href={`/listings/${listing._id}`}
                    className="no-underline text-inherit hover:underline"
                  >
                    {listing.title}
                  </Link>
                </CardTitle>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                  {listing.description}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-medium">${listing.price}</span>
                  <span className="text-sm text-muted-foreground">
                    {listing.condition}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}