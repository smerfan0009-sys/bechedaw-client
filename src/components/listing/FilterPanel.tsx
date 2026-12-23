"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePathname, useSearchParams, useRouter } from "next/navigation";

interface FilterPanelProps {
  initialFilters?: {
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    location?: string;
    searchQuery?: string;
  };
  onApply: (filters: {
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    location?: string;
    searchQuery?: string;
  }) => void;
}

export function FilterPanel({
  initialFilters,
  onApply,
}: FilterPanelProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  // State from URL
  const [category, setCategory] = useState(() =>
    searchParams.get("category") || ""
  );
  const [minPrice, setMinPrice] = useState(() =>
    searchParams.get("minPrice") || ""
  );
  const [maxPrice, setMaxPrice] = useState(() =>
    searchParams.get("maxPrice") || ""
  );
  const [condition, setCondition] = useState(() =>
    searchParams.get("condition") || ""
  );
  const [location, setLocation] = useState(() =>
    searchParams.get("location") || ""
  );
  const [searchQuery, setSearchQuery] = useState(() =>
    searchParams.get("query") || ""
  );

  useEffect(() => {
    const handleUrlChange = () => {
      const newSearchParams = new URLSearchParams(
        pathname.includes("?") ? pathname.split("?")[1] : ""
      );
      setCategory(newSearchParams.get("category") || "");
      setMinPrice(newSearchParams.get("minPrice") || "");
      setMaxPrice(newSearchParams.get("maxPrice") || "");
      setCondition(newSearchParams.get("condition") || "");
      setLocation(newSearchParams.get("location") || "");
      setSearchQuery(newSearchParams.get("query") || "");
    };
    // Listen for URL changes
    const timeoutId = setTimeout(handleUrlChange, 100);
    return () => clearTimeout(timeoutId);
  }, [pathname]);

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();

    if (category) params.append("category", category);
    if (minPrice) params.append("minPrice", minPrice);
    if (maxPrice) params.append("maxPrice", maxPrice);
    if (condition) params.append("condition", condition);
    if (location) params.append("location", location);
    if (searchQuery) params.append("query", searchQuery);

    onApply({
      category,
      minPrice,
      maxPrice,
      condition,
      location,
      searchQuery,
    });

    // Update URL without reloading
    const newPathname = pathname.split("?")[0];
    router.push(`${newPathname}?${params.toString()}`);
  }, [
    category,
    minPrice,
    maxPrice,
    condition,
    location,
    searchQuery,
    onApply,
    pathname,
    router,
  ]);

  const clearFilters = useCallback(() => {
    const newPathname = pathname.split("?")[0];
    router.push(newPathname);
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setLocation("");
    setSearchQuery("");
  }, [pathname, router]);

  return (
    <div className="bg-card p-4 rounded-lg border border-border/50 mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Category Filter */}
        <div className="flex-1 min-w-0">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Category
          </label>
          <Select
            onValueChange={(value) => setCategory(value != null ? String(value) : "")}
            value={category || ""}
          >
            <SelectItem value="">All Categories</SelectItem>
            <SelectItem value="electronics">Electronics</SelectItem>
            <SelectItem value="fashion">Fashion</SelectItem>
            <SelectItem value="home">Home & Garden</SelectItem>
            <SelectItem value="books">Books</SelectItem>
          </Select>
        </div>

        {/* Min Price */}
        <div className="flex-1 min-w-0">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Min Price (BDT)
          </label>
          <Input
            type="number"
            placeholder="e.g. 500"
            value={minPrice || ""}
            onChange={(e) => setMinPrice(e.target.value || "")}
            className="w-full"
          />
        </div>

        {/* Max Price */}
        <div className="flex-1 min-w-0">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Max Price (BDT)
          </label>
          <Input
            type="number"
            placeholder="e.g. 5000"
            value={maxPrice || ""}
            onChange={(e) => setMaxPrice(e.target.value || "")}
            className="w-full"
          />
        </div>

        {/* Condition */}
        <div className="flex-1 min-w-0">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Condition
          </label>
          <Select
            onValueChange={(value) => setCondition(value != null ? String(value) : "")}
            value={condition || ""}
          >
            <SelectItem value="">All Conditions</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="like-new">Like-New</SelectItem>
            <SelectItem value="used">Used</SelectItem>
            <SelectItem value="refurbished">Refurbished</SelectItem>
          </Select>
        </div>

        {/* Location */}
        <div className="flex-1 min-w-0">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Location
          </label>
          <Input
            type="text"
            placeholder="e.g. Dhaka, Chittagong"
            value={location || ""}
            onChange={(e) => setLocation(e.target.value || "")}
            className="w-full"
          />
        </div>

        {/* Search */}
        <div className="flex-1 min-w-0">
          <label className="text-xs text-muted-foreground mb-1.5 block">
            Search
          </label>
          <Input
            type="search"
            placeholder="Search title or description..."
            value={searchQuery || ""}
            onChange={(e) => setSearchQuery(e.target.value || "")}
            className="w-full"
          />
        </div>

        {/* Apply & Clear buttons */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-border/10">
          <Button
            variant="secondary"
            size="sm"
            onClick={clearFilters}
            className="flex-1"
          >
            Clear
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={applyFilters}
            className="flex-1"
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}