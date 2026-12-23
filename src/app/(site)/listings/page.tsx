"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCcw,
  MapPin,
  Eye,
  Heart,
  ArrowUpDown,
  Tag,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { toast } from "@/lib/toast";

// shadcn/ui components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface Listing {
  _id: string;
  title: string;
  description?: string;
  price: number;
  category?: string;
  condition?: string;
  location?: string;
  views?: number;
  images?: string[];
  image?: string;
  createdAt?: string;
}

interface ListingsResponse {
  data: Listing[];
  total: number;
  page: number;
  pages: number;
}

const CATEGORIES = [
  "Electronics",
  "Mobiles & Tablets",
  "Laptops & Computers",
  "Vehicles",
  "Property",
  "Fashion & Lifestyle",
  "Home & Furniture",
  "Gaming",
];

const CONDITIONS = [
  { label: "Brand New", value: "new" },
  { label: "Like New", value: "like-new" },
  { label: "Used", value: "used" },
  { label: "Refurbished", value: "refurbished" },
];

const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Most Popular (Views)", value: "popular" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

const ITEMS_PER_PAGE = 8; // Adjust so total items span at least 2+ pages

const cardContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function AttractiveListingCard({ listing }: { listing: Listing }) {
  const [liked, setLiked] = useState(false);

  const coverImage =
    listing.images?.[0] ||
    listing.image ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

  return (
    <motion.div
      variants={cardItemVariants}
      whileHover={{ y: -6, transition: { duration: 0.22 } }}
      className="group relative flex flex-col h-full rounded-2xl border border-border/70 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/30 transition-shadow duration-300"
    >
      {/* Tall Image Section (aspect-[4/4.3] makes card noticeably taller & showcase-focused) */}
      <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-muted">
        <Link href={`/listings/${listing._id}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {listing.condition && (
            <Badge className="bg-background/90 text-foreground backdrop-blur-md border-0 shadow-sm text-[11px] font-semibold capitalize px-2.5 py-0.5">
              {listing.condition.replace("-", " ")}
            </Badge>
          )}
          {listing.category && (
            <Badge
              variant="secondary"
              className="bg-primary/90 text-primary-foreground backdrop-blur-md border-0 shadow-sm text-[11px] px-2.5 py-0.5"
            >
              {listing.category}
            </Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setLiked((prev) => !prev);
            toast.success(
              !liked ? "Saved to wishlist" : "Removed from wishlist"
            );
          }}
          aria-label="Save listing"
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/85 backdrop-blur-md flex items-center justify-center shadow-sm hover:bg-background transition-colors"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${liked
                ? "fill-rose-500 text-rose-500"
                : "text-foreground/80 hover:text-rose-500"
              }`}
          />
        </button>

        {/* Bottom Overlay Price Tag */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white pointer-events-none">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white/75 font-medium">
              Price
            </p>
            <p className="text-xl font-extrabold tracking-tight drop-shadow-sm">
              ৳ {listing.price.toLocaleString()}
            </p>
          </div>

          {typeof listing.views === "number" && (
            <span className="inline-flex items-center gap-1 text-xs bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full text-white/90">
              <Eye className="h-3.5 w-3.5" />
              {listing.views}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5 justify-between gap-4">
        <div className="space-y-2">
          <Link
            href={`/listings/${listing._id}`}
            className="block font-bold text-base sm:text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors"
          >
            {listing.title}
          </Link>

          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
            {listing.description ||
              "Verified listing with fast seller response and safe checkout."}
          </p>
        </div>

        {/* Metadata & CTA */}
        <div className="space-y-3 pt-2 border-t border-border/60">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 truncate max-w-[65%]">
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="truncate">
                {listing.location || "Dhaka, Bangladesh"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          </div>

          <Button
            asChild
            className="w-full h-10 rounded-xl font-semibold gap-1.5 group/btn"
          >
            <Link href={`/listings/${listing._id}`}>
              View Details
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function BrowseListingsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read all filter/sort/pagination params directly from URL
  const query = searchParams.get("query") || "";
  const category = searchParams.get("category") || "";
  const condition = searchParams.get("condition") || "";
  const location = searchParams.get("location") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  // Local controlled inputs synced without useEffect
  const urlSignature = `${query}|${location}|${minPrice}|${maxPrice}`;
  const [prevSignature, setPrevSignature] = useState(urlSignature);
  const [searchInput, setSearchInput] = useState(query);
  const [locationInput, setLocationInput] = useState(location);
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

  if (urlSignature !== prevSignature) {
    setPrevSignature(urlSignature);
    setSearchInput(query);
    setLocationInput(location);
    setMinPriceInput(minPrice);
    setMaxPriceInput(maxPrice);
  }

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [retryTick, setRetryTick] = useState(0);

  // Update URL params -> triggers backend API fetch
  const updateFilters = (
    updates: Record<string, string>,
    resetPage = true
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, val]) => {
      const trimmed = val.trim();
      if (trimmed && trimmed !== "all") {
        params.set(key, trimmed);
      } else {
        params.delete(key);
      }
    });

    if (resetPage) {
      params.delete("page");
    }

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newPage > 1) {
      params.set("page", newPage.toString());
    } else {
      params.delete("page");
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleResetAll = () => {
    setSearchInput("");
    setLocationInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    router.push(pathname);
  };

  // Fetch filtered, sorted, paginated listings from Backend MongoDB API
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const fetchListings = async () => {
      await Promise.resolve();
      if (!active) return;

      setLoading(true);
      setError(null);

      try {
        const apiParams = new URLSearchParams({
          page: page.toString(),
          limit: ITEMS_PER_PAGE.toString(),
          sort,
        });

        if (query) apiParams.set("query", query);
        if (category) apiParams.set("category", category);
        if (condition) apiParams.set("condition", condition);
        if (location) apiParams.set("location", location);
        if (minPrice) apiParams.set("minPrice", minPrice);
        if (maxPrice) apiParams.set("maxPrice", maxPrice);

        const data = await apiRequest<ListingsResponse>(
          `/listings?${apiParams.toString()}`,
          { signal: controller.signal } as RequestInit
        );

        if (!active) return;
        setListings(data.data || []);
        setTotal(data.total || 0);
        setTotalPages(Math.max(1, data.pages || 1));
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Failed to load listings"
        );
        toast.error("Failed to load listings. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchListings();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    query,
    category,
    condition,
    location,
    minPrice,
    maxPrice,
    sort,
    page,
    retryTick,
  ]);

  const handleSearchAndFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({
      query: searchInput,
      location: locationInput,
      minPrice: minPriceInput,
      maxPrice: maxPriceInput,
    });
  };

  const activeFilterCount = [
    query,
    category,
    condition,
    location,
    minPrice,
    maxPrice,
  ].filter(Boolean).length;

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16">
        <ErrorState
          error={error}
          onRetry={() => setRetryTick((prev) => prev + 1)}
        />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-gradient-to-b from-muted/40 via-background to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          {/* Header */}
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

              {!loading && (
                <div className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground bg-muted/60 px-4 py-2 rounded-full border border-border/50">
                    Showing{" "}
                    <span className="font-semibold text-foreground">
                      {listings.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-foreground">
                      {total}
                    </span>{" "}
                    results
                  </div>
                </div>
              )}
            </div>

            {/* Primary Search + Sort Bar */}
            <form
              onSubmit={handleSearchAndFilterSubmit}
              className="space-y-4 bg-card/80 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-border/70 shadow-sm"
            >
              <div className="flex flex-col lg:flex-row gap-3">
                {/* Title & Description Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    type="text"
                    placeholder="Search title or description (e.g., iPhone 15, gaming monitor...)"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="pl-10 pr-9 h-11 rounded-xl bg-background"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        updateFilters({ query: "" });
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <Select
                    value={sort}
                    onValueChange={(val) => updateFilters({ sort: val })}
                  >
                    <SelectTrigger className="w-full sm:w-[220px] h-11 rounded-xl bg-background">
                      <ArrowUpDown className="h-4 w-4 mr-2 text-muted-foreground" />
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Mobile Filter Drawer Trigger */}
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="lg:hidden h-11 rounded-xl gap-2"
                      >
                        <SlidersHorizontal className="h-4 w-4" />
                        Filters
                        {activeFilterCount > 0 && (
                          <Badge className="ml-1 px-1.5 py-0 text-xs">
                            {activeFilterCount}
                          </Badge>
                        )}
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[320px] sm:w-[380px]">
                      <SheetHeader>
                        <SheetTitle>Filter Listings</SheetTitle>
                      </SheetHeader>
                      <div className="space-y-4 mt-6">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">
                            Category
                          </label>
                          <Select
                            value={category || "all"}
                            onValueChange={(val) =>
                              updateFilters({ category: val })
                            }
                          >
                            <SelectTrigger className="h-10 rounded-xl">
                              <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Categories</SelectItem>
                              {CATEGORIES.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">
                            Condition
                          </label>
                          <Select
                            value={condition || "all"}
                            onValueChange={(val) =>
                              updateFilters({ condition: val })
                            }
                          >
                            <SelectTrigger className="h-10 rounded-xl">
                              <SelectValue placeholder="Any Condition" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Any Condition</SelectItem>
                              {CONDITIONS.map((cond) => (
                                <SelectItem key={cond.value} value={cond.value}>
                                  {cond.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">
                            Location
                          </label>
                          <Input
                            placeholder="e.g., Dhaka, Khilgaon..."
                            value={locationInput}
                            onChange={(e) => setLocationInput(e.target.value)}
                            className="h-10 rounded-xl"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                              Min Price (৳)
                            </label>
                            <Input
                              type="number"
                              min={0}
                              placeholder="0"
                              value={minPriceInput}
                              onChange={(e) => setMinPriceInput(e.target.value)}
                              className="h-10 rounded-xl"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                              Max Price (৳)
                            </label>
                            <Input
                              type="number"
                              min={0}
                              placeholder="Any"
                              value={maxPriceInput}
                              onChange={(e) => setMaxPriceInput(e.target.value)}
                              className="h-10 rounded-xl"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            type="button"
                            onClick={() =>
                              updateFilters({
                                query: searchInput,
                                location: locationInput,
                                minPrice: minPriceInput,
                                maxPrice: maxPriceInput,
                              })
                            }
                            className="flex-1 rounded-xl"
                          >
                            Apply Filters
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleResetAll}
                            className="rounded-xl"
                          >
                            Reset
                          </Button>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>

                  <Button type="submit" className="h-11 px-6 rounded-xl">
                    Search
                  </Button>
                </div>
              </div>

              {/* Desktop Advanced Filter Row */}
              <div className="hidden lg:grid grid-cols-12 gap-3 pt-2 border-t border-border/50">
                {/* Category */}
                <div className="col-span-3">
                  <Select
                    value={category || "all"}
                    onValueChange={(val) => updateFilters({ category: val })}
                  >
                    <SelectTrigger className="h-10 rounded-xl bg-background">
                      <Tag className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Condition */}
                <div className="col-span-2">
                  <Select
                    value={condition || "all"}
                    onValueChange={(val) => updateFilters({ condition: val })}
                  >
                    <SelectTrigger className="h-10 rounded-xl bg-background">
                      <SelectValue placeholder="Condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any Condition</SelectItem>
                      {CONDITIONS.map((cond) => (
                        <SelectItem key={cond.value} value={cond.value}>
                          {cond.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Location */}
                <div className="col-span-3 relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    type="text"
                    placeholder="Location (e.g. Dhaka)"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    className="pl-8 h-10 rounded-xl bg-background"
                  />
                </div>

                {/* Min & Max Price */}
                <div className="col-span-3 flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    placeholder="Min ৳"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="h-10 rounded-xl bg-background"
                  />
                  <span className="text-muted-foreground text-xs">–</span>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Max ৳"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>

                {/* Apply / Reset */}
                <div className="col-span-1 flex items-center justify-end">
                  {activeFilterCount > 0 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetAll}
                      title="Reset all filters"
                      className="h-10 px-2.5 rounded-xl text-muted-foreground hover:text-destructive"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      className="h-10 w-full rounded-xl"
                    >
                      Filter
                    </Button>
                  )}
                </div>
              </div>

              {/* Active Filter Chips */}
              <AnimatePresence>
                {activeFilterCount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-wrap items-center gap-2 pt-1"
                  >
                    <span className="text-xs text-muted-foreground">
                      Active filters:
                    </span>
                    {query && (
                      <Badge variant="secondary" className="gap-1 rounded-full">
                        Search: &ldquo;{query}&rdquo;
                        <X
                          className="h-3 w-3 cursor-pointer"
                          onClick={() => updateFilters({ query: "" })}
                        />
                      </Badge>
                    )}
                    {category && (
                      <Badge variant="secondary" className="gap-1 rounded-full">
                        {category}
                        <X
                          className="h-3 w-3 cursor-pointer"
                          onClick={() => updateFilters({ category: "" })}
                        />
                      </Badge>
                    )}
                    {condition && (
                      <Badge
                        variant="secondary"
                        className="gap-1 rounded-full capitalize"
                      >
                        {condition.replace("-", " ")}
                        <X
                          className="h-3 w-3 cursor-pointer"
                          onClick={() => updateFilters({ condition: "" })}
                        />
                      </Badge>
                    )}
                    {location && (
                      <Badge variant="secondary" className="gap-1 rounded-full">
                        Location: {location}
                        <X
                          className="h-3 w-3 cursor-pointer"
                          onClick={() => updateFilters({ location: "" })}
                        />
                      </Badge>
                    )}
                    {(minPrice || maxPrice) && (
                      <Badge variant="secondary" className="gap-1 rounded-full">
                        Price: ৳{minPrice || "0"} – ৳{maxPrice || "∞"}
                        <X
                          className="h-3 w-3 cursor-pointer"
                          onClick={() =>
                            updateFilters({ minPrice: "", maxPrice: "" })
                          }
                        />
                      </Badge>
                    )}
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="text-xs text-primary hover:underline ml-1"
                    >
                      Clear all
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.div>

          {/* Listings Grid / States */}
          <div className="pt-8">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="skeleton-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-border/60 bg-card overflow-hidden shadow-sm"
                    >
                      <Skeleton className="aspect-[4/4.3] w-full" />
                      <div className="p-5 space-y-3">
                        <Skeleton className="h-5 w-4/5" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-10 w-full rounded-xl mt-2" />
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : listings.length === 0 ? (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="py-12"
                >
                  <EmptyState
                    title="No matching listings found"
                    description="Try broadening your price range, clearing a filter, or searching with different keywords."
                    action={
                      <Button
                        variant="outline"
                        onClick={handleResetAll}
                        className="rounded-xl"
                      >
                        Reset All Filters
                      </Button>
                    }
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={`grid-${page}-${sort}-${urlSignature}-${category}-${condition}`}
                  variants={cardContainerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-12"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {listings.map((listing) => (
                      <AttractiveListingCard
                        key={listing._id}
                        listing={listing}
                      />
                    ))}
                  </div>

                  {/* Multi-Page Numbered Pagination */}
                  {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border/60">
                      <p className="text-sm text-muted-foreground">
                        Page{" "}
                        <span className="font-semibold text-foreground">
                          {page}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-foreground">
                          {totalPages}
                        </span>
                      </p>

                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={page <= 1}
                          onClick={() => handlePageChange(page - 1)}
                          className="rounded-xl gap-1"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </Button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter(
                            (p) =>
                              p === 1 ||
                              p === totalPages ||
                              Math.abs(p - page) <= 1
                          )
                          .map((p, idx, arr) => (
                            <div key={p} className="flex items-center gap-1.
