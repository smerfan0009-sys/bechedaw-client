"use client";

import { useState, useEffect, useCallback } from "react";
import { Select, SelectItem } from "@/components/ui/select";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface SortSelectProps {
  onSortChange: (sortBy: string) => void;
}

export function SortSelect({ onSortChange }: SortSelectProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  // State from URL
  const [sortBy, setSortBy] = useState(() => {
    const spSort = searchParams.get("sortBy");
    return spSort || "created_at_desc";
  });

  useEffect(() => {
    const handleUrlChange = () => {
      const newSearchParams = new URLSearchParams(
        pathname.includes("?") ? pathname.split("?")[1] : ""
      );
      setSortBy(newSearchParams.get("sortBy") || "created_at_desc");
    };
    const timeoutId = setTimeout(handleUrlChange, 100);
    return () => clearTimeout(timeoutId);
  }, [pathname]);

  const handleSortChange = useCallback(
    (value: string | null) => {
      const stringValue = value ?? "created_at_desc";
      setSortBy(stringValue);
      onSortChange(stringValue);
    },
    [onSortChange]
  );

  return (
    <Select
      onValueChange={handleSortChange}
      value={sortBy || ""}
    >
      <SelectItem value="created_at_desc">Newest First</SelectItem>
      <SelectItem value="price_asc">Price Low to High</SelectItem>
      <SelectItem value="price_desc">Price High to Low</SelectItem>
      <SelectItem value="views_desc">Most Viewed</SelectItem>
    </Select>
  );
}