"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ImageOff, MapPin, Search } from "lucide-react";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";

interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  condition: "new" | "used" | "refurbished" | "like-new";
  images: string[];
  location: string;
  createdAt: string;
}

interface Category {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  image: string;
  isActive: boolean;
}

interface ListingsResponse {
  data: Listing[];
  total: number;
  page: number;
  pages: number;
}

const PAGE_SIZE = 12;

const emptyFilters = {
  search: "",
  condition: "",
  minPrice: "",
  maxPrice: "",
  location: "",
  sort: "newest",
};
type Filters = typeof emptyFilters;

const conditions = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/40";
const buttonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const gridClass =
  "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

// Backend-er query param nam alada hole shudhu ei function change korben
function buildQuery(slug: string, filters: Filters, page: number) {
  const query = new URLSearchParams({
    category: slug,
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  Object.entries(filters).forEach(([key, value]) => {
    if (value.trim()) query.set(key, value.trim());
  });
  return query.toString();
}

export default function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  // key dile category bodlale filter ar page reset hoy
  return <CategoryView key={id} categoryId={id} />;
}

function CategoryView({ categoryId }: { categoryId: string }) {
  const [category, setCategory] = useState<Category | null>(null);
  const [categoryError, setCategoryError] = useState("");
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    data?: ListingsResponse;
    error?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<Category>(`/categories/${encodeURIComponent(categoryId)}`)
      .then((data) => {
        if (!active) return;
        if (!data?._id || !data.isActive) {
          setCategoryError("Category not found or unavailable.");
          return;
        }
        setCategory(data);
      })
      .catch((err) => {
        if (!active) return;
        setCategoryError(
          err instanceof Error ? err.message : "Failed to load category.",
        );
      });
    return () => {
      active = false;
    };
  }, [categoryId, retry]);

  const query = category ? buildQuery(category.slug, filters, page) : "";
  const requestKey = `${query}|${retry}`;

  useEffect(() => {
    if (!query) return;
    let active = true;
    apiRequest<ListingsResponse>(`/listings?${query}`)
      .then((data) => {
        if (active) setResult({ key: requestKey, data });
      })
      .catch((err) => {
        if (!active) return;
        setResult({
          key: requestKey,
          error: err instanceof Error ? err.message : "Failed to load listings.",
        });
      });
    return () => {
      active = false;
    };
  }, [query, requestKey]);

  const loading = result?.key !== requestKey;
  const listings = result?.data?.data ?? [];
  const total = result?.data?.total ?? 0;
  const pages = result?.data?.pages ?? 1;
  const hasFilters = Boolean(
    filters.search ||
    filters.condition ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.location,
  );

  function retryLoad() {
    setCategoryError("");
    setRetry((value) => value + 1);
  }

  // Select ar chip sathe sathe apply hoy
  function applyNow(change: Partial<Filters>) {
    setDraft((current) => ({ ...current, ...change }));
    setFilters((current) => ({ ...current, ...change }));
    setPage(1);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const min = Number(draft.minPrice || 0);
    const max = Number(draft.maxPrice || Infinity);
    if (min < 0 || max < 0 || min > max) {
      toast.error("Enter a valid price range.");
      return;
    }
    setFilters(draft);
    setPage(1);
  }

  function clearFilters() {
    setDraft(emptyFilters);
    setFilters(emptyFilters);
    setPage(1);
  }

  function goToPage(next: number) {
    setPage(next);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
  }

  if (categoryError) {
    return (
      <div className="container mx-auto px-4 py-16">
        <ErrorState error={categoryError} onRetry={retryLoad} />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <CardSkeletons />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-primary">Categories</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-foreground">{category.name}</span>
      </nav>

      {/* Hero */}
      <header className="relative flex min-h-64 items-end overflow-hidden rounded-2xl bg-neutral-800 sm:min-h-80">
        {category.image && (
          <img src={category.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative max-w-2xl p-6 text-white sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{category.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
            {category.description ||
              `Browse pre-owned ${category.name.toLowerCase()} from sellers on Bechedaw.`}
          </p>
        </div>
      </header>

      {/* Filters */}
      <form onSubmit={handleSubmit} className="mt-6 space-y-3 rounded-2xl border bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input
              aria-label="Search this category"
              placeholder={`Search in ${category.name}`}
              value={draft.search}
              onChange={(e) => setDraft({ ...draft, search: e.target.value })}
              className={`${inputClass} pl-9`}
            />
          </div>
          <input
            aria-label="Location"
            placeholder="Location"
            value={draft.location}
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            className={inputClass}
          />
          <input
            type="number"
            min={0}
            aria-label="Minimum price"
            placeholder="Min ৳"
            value={draft.minPrice}
            onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })}
            className={inputClass}
          />
          <input
            type="number"
            min={0}
            aria-label="Maximum price"
            placeholder="Max ৳"
            value={draft.maxPrice}
            onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
            className={inputClass}
          />
          <button type="submit" className={`${buttonClass} bg-primary text-primary-foreground hover:bg-primary/90`}>
            Search
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          {conditions.map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={filters.condition === item.value}
              onClick={() => applyNow({ condition: item.value })}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${filters.condition === item.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-muted"
                }`}
            >
              {item.label}
            </button>
          ))}
          <select
            aria-label="Sort listings"
            value={filters.sort}
            onChange={(e) => applyNow({ sort: e.target.value })}
            className={`${inputClass} sm:ml-auto sm:w-52`}
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="popular">Most viewed</option>
          </select>
        </div>
      </form>

      {/* Results */}
      <section id="results" className="scroll-mt-24 pt-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold" aria-live="polite">
            {loading ? "Loading listings" : `${total} ${total === 1 ? "listing" : "listings"}`}
          </h2>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="text-sm font-medium text-primary hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <CardSkeletons />
        ) : result?.error ? (
          <ErrorState error={result.error} onRetry={retryLoad} />
        ) : listings.length === 0 ? (
          <EmptyState
            title={hasFilters ? "No matching listings" : "No listings in this category"}
            description={
              hasFilters
                ? "Try a wider price range or clear the filters."
                : "Nothing is for sale here yet. Please check back later."
            }
          />
        ) : (
          <div className={gridClass}>
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}

        {!loading && pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)} className={`${buttonClass} border hover:bg-muted`}>
              Previous
            </button>
            <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
            <button type="button" disabled={page >= pages} onClick={() => goToPage(page + 1)} className={`${buttonClass} border hover:bg-muted`}>
              Next
            </button>
          </div>
        )}
      </section>

      <aside className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl bg-primary/10 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold">Have something to sell?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Apply as a seller and list it after approval.</p>
        </div>
        <Link href="/dashboard/user/become-seller" className={`${buttonClass} bg-primary text-primary-foreground hover:bg-primary/90`}>
          Become a seller
        </Link>
      </aside>
    </div>
  );
}

function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {listing.images?.[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
          />
        ) : (
          <ImageOff aria-label="No image" className="absolute inset-0 m-auto h-8 w-8 text-muted-foreground" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-medium capitalize">
          {listing.condition.replace("-", " ")}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-lg font-bold text-primary">৳{listing.price.toLocaleString("en-BD")}</p>
        <h3 className="mt-1 line-clamp-1 font-semibold">{listing.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">{listing.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{listing.location || "Not provided"}</span>
          </span>
          <span className="shrink-0">
            {new Date(listing.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
          </span>
        </div>
        <Link href={`/listings/${listing._id}`} className={`${buttonClass} mt-4 border hover:bg-muted`}>
          View details
        </Link>
      </div>
    </article>
  );
}

function CardSkeletons() {
  return (
    <div className={gridClass}>
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="h-80 w-full rounded-xl" />
      ))}
    </div>
  );
}