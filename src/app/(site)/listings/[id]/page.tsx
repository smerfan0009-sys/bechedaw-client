
"use client";

import {
  Suspense,
  useMemo,
  useEffect,
  useState,
  useRef,
} from "react";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import {
  AnimatePresence,
  MotionConfig,
  motion,
} from "motion/react";

import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Expand,
  Heart,
  ImageIcon,
  MapPin,
  Share2,
  ShieldCheck,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

import { useAuth } from "@/hooks/useAuth";
import { useWishlist } from "@/hooks/useWishlist";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

import { Skeleton } from "@/components/ui/skeleton";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import ErrorState from "@/components/shared/ErrorState";

// ============================================
// TYPES
// ============================================

interface Listing {
  _id: string;
  categoryId: string;
  title: string;
  description: string;
  price: number;

  condition:
  | "new"
  | "like-new"
  | "used"
  | "refurbished";

  images: string[];
  location: string;

  status: "pending" | "approved" | "rejected";

  views?: number;
  createdAt: string;

  seller?: {
    name?: string;
    businessName?: string;
  };
}

type RelatedResponse =
  | Listing[]
  | {
    items?: Listing[];
    listings?: Listing[];
    data?: Listing[];
  };

// ============================================
// CONSTANTS
// ============================================

const conditions = {
  new: {
    label: "New",
    note: "Unused item.",
  },

  "like-new": {
    label: "Like new",
    note: "Barely used, very few signs of wear.",
  },

  used: {
    label: "Used",
    note: "Has been used. Check the photos for wear.",
  },

  refurbished: {
    label: "Refurbished",
    note: "Repaired or restored before resale.",
  },
};

const assurances = [
  {
    icon: BadgeCheck,
    text: "Approved seller",
  },
  {
    icon: ShieldCheck,
    text: "Checked listing",
  },
  {
    icon: CreditCard,
    text: "Online payment",
  },
];

const steps = [
  ["Order", "Press Buy now and confirm your delivery address."],
  ["Pay", "Complete payment through the payment gateway."],
  ["Receive", "The seller ships or delivers the item."],
  ["Review", "Mark it delivered and rate the seller."],
];

const tips = [
  "Look through every photo before you pay.",
  "Keep your payment on Bechedaw. Don't send money directly.",
  "Never share an OTP or password with anyone.",
];

const formatPrice = (value: number) =>
  `৳${value.toLocaleString("en-BD")}`;

const rise = {
  initial: {
    opacity: 0,
    y: 16,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
};

// ============================================
// PAGE SKELETON
// ============================================

function PageSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1.3fr_1fr]">
      <Skeleton className="aspect-[4/3] w-full rounded-3xl" />

      <div className="space-y-4">
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-48 w-full rounded-3xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    </div>
  );
}

// ============================================
// MAIN PAGE
// ============================================

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ListingRoute />
    </Suspense>
  );
}

function ListingRoute() {
  const { id } = useParams<{ id: string }>();

  return <ListingDetails key={id} id={id} />;
}

// ============================================
// LISTING DETAILS
// ============================================

function ListingDetails({ id }: { id: string }) {
  const router = useRouter();

  const [listing, setListing] = useState<Listing | null>(null);
  const [related, setRelated] = useState<Listing[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const {
    user,
    isPending,
    isAuthenticated,
  } = useAuth();

  const {
    isInWishlist,
    toggleWishlist,
  } = useWishlist();

  // Prevent duplicate API calls during React StrictMode effect replay.
  const listingRequestRef = useRef<{
    id: string;
    promise: Promise<{
      listing: Listing;
      related: Listing[];
    }>;
  } | null>(null);

  // ============================================
  // AUTHENTICATION + LISTING FETCH
  // ============================================

  useEffect(() => {
    if (isPending) return;

    // Guest users cannot access product details.
    if (!isAuthenticated) {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(
          `/listings/${id}`,
        )}`,
      );

      return;
    }

    let mounted = true;

    // Reuse request for the same listing.
    if (listingRequestRef.current?.id !== id) {
      const promise = (async () => {
        const data = await apiRequest<Listing>(
          `/listings/${id}`,
        );

        let relatedItems: Listing[] = [];

        try {
          const response =
            await apiRequest<RelatedResponse>(
              `/listings?categoryId=${encodeURIComponent(
                data.categoryId,
              )}&limit=5`,
            );

          const items = Array.isArray(response)
            ? response
            : (
              response.items ??
              response.listings ??
              response.data ??
              []
            );

          relatedItems = items
            .filter((item) => item._id !== data._id)
            .slice(0, 4);
        } catch {
          // Related listings are optional.
        }

        return {
          listing: data,
          related: relatedItems,
        };
      })();

      listingRequestRef.current = {
        id,
        promise,
      };
    }

    const request = listingRequestRef.current.promise;

    request
      .then((result) => {
        if (!mounted) return;

        setListing(result.listing);
        setRelated(result.related);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!mounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load listing",
        );
      });

    return () => {
      mounted = false;
    };
  }, [
    id,
    isPending,
    isAuthenticated,
    router,
  ]);

  // ============================================
  // DERIVED VALUES
  // ============================================

  const isSeller = useMemo(
    () =>
      user?.role === "seller" &&
      listing?.seller?.businessName !== undefined,
    [user?.role, listing?.seller],
  );

  const isAdmin = useMemo(
    () => user?.role === "admin",
    [user?.role],
  );

  const isBuyer = useMemo(
    () =>
      user?.role === "user" ||
      (
        user?.role === "seller" &&
        user?.sellerStatus === "approved"
      ),
    [user?.role, user?.sellerStatus],
  );

  const canWishlist = useMemo(() => {
    if (!isAuthenticated || isPending) return false;

    return !isAdmin && !isSeller;
  }, [
    isAuthenticated,
    isPending,
    isAdmin,
    isSeller,
  ]);

  const canBuy = useMemo(() => {
    if (!isAuthenticated || isPending || !listing) {
      return false;
    }

    if (isAdmin) return true;
    if (isSeller) return false;

    return (
      isBuyer &&
      listing.status === "approved"
    );
  }, [
    isAuthenticated,
    isPending,
    isAdmin,
    isBuyer,
    isSeller,
    listing,
  ]);

  // ============================================
  // SHARE
  // ============================================

  async function handleShare() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: listing?.title,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied.");
      }
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === "AbortError"
      ) {
        return;
      }

      toast.error("Could not share this listing.");
    }
  }

  // ============================================
  // AUTH LOADING / REDIRECT
  // ============================================

  if (isPending || !isAuthenticated) {
    return <PageSkeleton />;
  }

  // ============================================
  // ERROR
  // ============================================

  if (error) {
    return (
      <ErrorState
        error={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!listing) {
    return <PageSkeleton />;
  }

  // ============================================
  // LISTING DATA
  // ============================================

  const images = listing.images ?? [];

  const condition = conditions[listing.condition];

  const sellerName =
    listing.seller?.businessName ||
    listing.seller?.name;

  const posted = new Date(
    listing.createdAt,
  ).toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const move = (by: number) => {
    if (!images.length) return;

    setActive(
      (current) =>
        (current + by + images.length) % images.length,
    );
  };

  const saved = isInWishlist(listing._id);

  // ============================================
  // SELLER / BUYER ACTION
  // ============================================

  const sellerAction = isSeller ? (
    <Link
      href={`/dashboard/seller/listings/${listing._id}/edit`}
      className={cn(
        buttonVariants({ size: "lg" }),
        "flex-1",
      )}
    >
      Edit listing
    </Link>
  ) : canBuy ? (
    <Link
      href={`/checkout/${listing._id}`}
      className={cn(
        buttonVariants({ size: "lg" }),
        "flex-1",
      )}
    >
      Buy now
    </Link>
  ) : null;

  // ============================================
  // IMAGE NAVIGATION
  // ============================================

  const arrows = images.length > 1 && (
    <>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Previous photo"
        onClick={() => move(-1)}
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full"
      >
        <ChevronLeft className="size-5" />
      </Button>

      <Button
        variant="secondary"
        size="icon"
        aria-label="Next photo"
        onClick={() => move(1)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
      >
        <ChevronRight className="size-5" />
      </Button>
    </>
  );

  // ============================================
  // ACTIVE PHOTO
  // ============================================

  const photo = (
    <AnimatePresence
      mode="wait"
      initial={false}
    >
      <motion.div
        key={active}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="absolute inset-0"
      >
        {images[active] ? (
          <Image
            src={images[active]}
            alt={`${listing.title}, photo ${active + 1}`}
            fill
            unoptimized
            className="object-contain"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <ImageIcon className="size-12 text-muted-foreground" />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );

  // ============================================
  // RENDER
  // ============================================

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-16">

        {/* Breadcrumb */}

        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex gap-2 text-sm text-muted-foreground"
        >
          <Link
            href="/"
            className="hover:text-foreground"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            href="/listings"
            className="hover:text-foreground"
          >
            Listings
          </Link>

          <span>/</span>

          <span className="truncate text-foreground">
            {listing.title}
          </span>
        </nav>

        {/* Main Product */}

        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">

          {/* Image Gallery */}

          <motion.section
            {...rise}
            className="min-w-0 space-y-3"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted">
              {photo}
              {arrows}

              {images.length > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setZoomed(true)}
                  className="absolute bottom-3 right-3 rounded-full"
                >
                  <Expand className="size-4" />
                  {active + 1} of {images.length}
                </Button>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-1">
                {images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    aria-label={`Show photo ${index + 1}`}
                    onClick={() => setActive(index)}
                    className={cn(
                      "relative size-20 shrink-0 overflow-hidden rounded-2xl transition",
                      index === active
                        ? "ring-2 ring-primary"
                        : "opacity-60 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.section>

          {/* Product Information */}

          <motion.aside
            {...rise}
            transition={{ delay: 0.1 }}
            className="space-y-5 lg:sticky lg:top-24 lg:self-start"
          >

            {/* Title */}

            <div className="space-y-2">
              {condition && (
                <Badge variant="secondary">
                  {condition.label}
                </Badge>
              )}

              <h1 className="text-3xl font-bold tracking-tight">
                {listing.title}
              </h1>

              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-4" />
                {listing.location}
              </p>
            </div>

            {/* Price Card */}

            <div className="overflow-hidden rounded-3xl border bg-card shadow-lg">

              <div className="bg-primary p-6 text-primary-foreground">
                <p className="text-sm opacity-80">
                  Price
                </p>

                <p className="text-4xl font-bold">
                  {formatPrice(listing.price)}
                </p>
              </div>

              <div className="space-y-4 p-5">

                <div className="flex items-center gap-3">

                  {canWishlist && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        toggleWishlist(listing._id)
                      }
                      aria-label={
                        saved
                          ? "Remove from wishlist"
                          : "Save listing"
                      }
                      aria-pressed={saved}
                    >
                      <Heart
                        className={cn(
                          "size-4 transition-colors",
                          saved &&
                          "fill-rose-500 text-rose-500",
                        )}
                      />
                    </Button>
                  )}

                  {sellerAction}

                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleShare}
                  >
                    <Share2 className="size-4" />
                    Share
                  </Button>

                </div>

                <ul className="flex flex-wrap justify-between gap-3 text-xs">
                  {assurances.map(
                    ({ icon: Icon, text }) => (
                      <li
                        key={text}
                        className="flex items-center gap-1"
                      >
                        <Icon className="size-4 text-primary" />
                        {text}
                      </li>
                    ),
                  )}
                </ul>

              </div>
            </div>

            {/* Seller */}

            <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">

              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                {sellerName
                  ? sellerName.charAt(0).toUpperCase()
                  : (
                    <BadgeCheck className="size-6" />
                  )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {sellerName || "Bechedaw seller"}
                </p>

                <p className="text-sm text-muted-foreground">
                  Listed on {posted}
                </p>
              </div>

              <Link
                href="/contact"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                })}
              >
                Ask us
              </Link>

            </div>

            {/* Views */}

            {listing.views !== undefined && (
              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                <Eye className="size-4" />
                {listing.views} views
              </p>
            )}

          </motion.aside>
        </div>

        {/* Product Details Tabs */}

        <Tabs
          defaultValue="description"
          className="mt-12"
        >
          <TabsList>
            <TabsTrigger value="description">
              Description
            </TabsTrigger>

            <TabsTrigger value="condition">
              Condition
            </TabsTrigger>

            <TabsTrigger value="safety">
              Safety tips
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="description"
            className="max-w-3xl whitespace-pre-line pt-3 leading-7"
          >
            {listing.description}
          </TabsContent>

          <TabsContent
            value="condition"
            className="pt-3"
          >
            <p className="font-semibold">
              {condition?.label}
            </p>

            <p className="text-muted-foreground">
              {condition?.note}
            </p>
          </TabsContent>

          <TabsContent
            value="safety"
            className="pt-3"
          >
            <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>

        {/* How Buying Works */}

        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-bold">
            How buying works
          </h2>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, text], index) => (
              <li
                key={title}
                className="rounded-2xl bg-muted/50 p-5"
              >
                <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {index + 1}
                </span>

                <p className="font-semibold">
                  {title}
                </p>

                <p className="text-sm text-muted-foreground">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Similar Listings */}

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-2xl font-bold">
              Similar items
            </h2>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <motion.div
                  key={item._id}
                  whileHover={{ y: -4 }}
                >
                  <Link
                    href={`/listings/${item._id}`}
                    className="group block overflow-hidden rounded-2xl border bg-card hover:shadow-lg"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      {item.images?.[0] && (
                        <Image
                          src={item.images[0]}
                          alt={item.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>

                    <div className="p-3">
                      <p className="truncate text-sm font-medium">
                        {item.title}
                      </p>

                      <p className="font-bold text-primary">
                        {formatPrice(item.price)}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {item.location}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Image Zoom Dialog */}

        <Dialog
          open={zoomed}
          onOpenChange={setZoomed}
        >
          <DialogContent className="w-[95vw] max-w-5xl sm:max-w-5xl">
            <DialogTitle className="truncate pr-8">
              {listing.title}
            </DialogTitle>

            <div className="relative h-[75vh]">
              {photo}
              {arrows}
            </div>
          </DialogContent>
        </Dialog>

      </main>
    </MotionConfig>
  );
}
