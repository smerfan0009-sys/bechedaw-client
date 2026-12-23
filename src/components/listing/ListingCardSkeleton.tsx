"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ListingCardSkeletonProps {
  className?: string;
}

export function ListingCardSkeleton({
  className,
}: ListingCardSkeletonProps) {
  return (
    <Card className={cn("h-full", className)}>
      <Skeleton className="h-48 w-full rounded-t-lg" />
      <CardContent className="p-4 flex-1">
        <Skeleton className="h-6 w-2/3 mb-2 rounded" />
        <Skeleton className="h-4 w-3/4 mb-1 rounded" />
        <Skeleton className="h-4 w-1/2 rounded" />
        <Skeleton className="h-4 w-2/3 rounded" />
      </CardContent>
    </Card>
  );
}