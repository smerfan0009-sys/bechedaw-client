
"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
} from "framer-motion";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { useAuth } from "@/hooks/useAuth";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  FileText,
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from "lucide-react";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  city: string;
  country: string;
}

interface Listing {
  _id: string;
  title: string;
  price: number;
  status: "pending" | "approved" | "rejected";
  seller?: {
    name?: string;
    businessName?: string;
  };
}

interface OrderResponse {
  orderId: string;
  amount: number;
}

interface PaymentResponse {
  transactionId: string;
  gatewayUrl: string;
}

interface OrderState {
  orderId: string;
  amount: number;
}

type RequestError = {
  message?: string;
};

function getErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as RequestError).message === "string"
  ) {
    return (error as RequestError).message!;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function formatPrice(value: number): string {
  return `৳${value.toLocaleString("en-BD")}`;
}

// --------------------------------------------------
// Animation Variants
// --------------------------------------------------

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// --------------------------------------------------
// Loading UI
// --------------------------------------------------

function CheckoutLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <div className="mb-8 h-5 w-48 animate-pulse rounded bg-muted" />

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <div className="h-12 w-64 animate-pulse rounded-lg bg-muted" />
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </div>

          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Shipping Form
// --------------------------------------------------

function ShippingForm({
  onSubmit,
  onClose,
  isSubmitting,
}: {
  onSubmit: (address: ShippingAddress) => Promise<void>;
  onClose: () => void;
  isSubmitting: boolean;
}) {
  const [form, setForm] = useState<ShippingAddress>({
    fullName: "",
    addressLine1: "",
    city: "",
    country: "Bangladesh",
  });

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target;

      setForm((previous) => ({
        ...previous,
        [name]: value,
      }));
    },
    []
  );

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    void onSubmit(form);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2 text-primary">
            <Truck className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-semibold">
              Delivery information
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Provide your correct address so the seller can deliver
              your purchased item.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="fullName" className="text-sm font-medium">
          Full Name
        </label>

        <div className="relative">
          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            id="fullName"
            name="fullName"
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={handleChange}
            className="h-12 pl-10"
            required
            disabled={isSubmitting}
            autoComplete="name"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="addressLine1" className="text-sm font-medium">
          Street Address
        </label>

        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            id="addressLine1"
            name="addressLine1"
            placeholder="House, road, area"
            value={form.addressLine1}
            onChange={handleChange}
            className="h-12 pl-10"
            required
            disabled={isSubmitting}
            autoComplete="street-address"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label htmlFor="city" className="text-sm font-medium">
            City
          </label>

          <Input
            id="city"
            name="city"
            placeholder="Dhaka"
            value={form.city}
            onChange={handleChange}
            className="h-12"
            required
            disabled={isSubmitting}
            autoComplete="address-level2"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="country" className="text-sm font-medium">
            Country
          </label>

          <Input
            id="country"
            name="country"
            value={form.country}
            onChange={handleChange}
            className="h-12"
            required
            disabled={isSubmitting}
            autoComplete="country-name"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button
          type="submit"
          className="h-12 flex-1 gap-2"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Continue to Payment
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="h-12"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Your information is used for order delivery.
      </p>
    </form>
  );
}

// --------------------------------------------------
// Error State
// --------------------------------------------------

function CheckoutError({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center"
    >
      <div className="mb-5 rounded-full bg-destructive/10 p-5 text-destructive">
        <XCircle className="h-10 w-10" />
      </div>

      <h2 className="text-2xl font-bold">{title}</h2>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <div className="mt-7 flex gap-3">
        <Button variant="outline">
          <Link href="/listings">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Browse Listings
          </Link>
        </Button>

        <Button>
          <Link href="/">Home</Link>
        </Button>
      </div>
    </motion.div>
  );
}

// --------------------------------------------------
// Main Page
// --------------------------------------------------

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutContent />
    </Suspense>
  );
}

// --------------------------------------------------
// Checkout Content
// --------------------------------------------------

function CheckoutContent() {
  const params = useParams<{ listingId: string }>();
  const listingId = params?.listingId;

  const router = useRouter();

  const { user, isAuthenticated, isPending } = useAuth();

  const [listingResult, setListingResult] = useState<{
    id: string;
    data: Listing | null;
    error: string | null;
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [shippingFormShown, setShippingFormShown] = useState(false);

  const [order, setOrder] = useState<OrderState | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaymentPending, setIsPaymentPending] = useState(false);

  const submittingRef = useRef(false);

  // --------------------------------------------------
  // Listing Fetching
  // --------------------------------------------------

  useEffect(() => {
    if (!listingId) return;

    let active = true;

    async function loadListing() {
      try {
        const data = await apiRequest<Listing>(
          `/listings/${encodeURIComponent(listingId)}`
        );

        if (!active) return;

        if (!data) {
          setListingResult({
            id: listingId,
            data: null,
            error: "Listing not found or unavailable.",
          });
          return;
        }

        setListingResult({
          id: listingId,
          data,
          error: null,
        });
      } catch (error: unknown) {
        if (!active) return;

        setListingResult({
          id: listingId,
          data: null,
          error: getErrorMessage(error),
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadListing();

    return () => {
      active = false;
    };
  }, [listingId]);

  // Derive the correct result for the current route.
  const listing =
    listingResult?.id === listingId
      ? listingResult.data
      : null;

  const error =
    listingResult?.id === listingId
      ? listingResult.error
      : null;

  if (!listingId) {
    return (
      <CheckoutError
        title="Invalid Listing"
        description="A valid listing ID is required to continue checkout."
      />
    );
  }

  if (isLoading || (!listing && !error)) {
    return <CheckoutLoading />;
  }

  if (error || !listing) {
    return (
      <CheckoutError
        title="Unable to Load Listing"
        description={error || "This listing could not be found."}
      />
    );
  }

  // --------------------------------------------------
  // Authentication Validation
  // --------------------------------------------------

  if (isPending) {
    return <CheckoutLoading />;
  }

  if (!isAuthenticated) {
    return (
      <CheckoutError
        title="Sign In Required"
        description="Please sign in to your Bechedaw account before purchasing this item."
      />
    );
  }

  // Preserve the existing seller eligibility rule.
  const isSeller =
    user?.role === "seller" &&
    listing.seller?.businessName !== undefined;

  if (isSeller) {
    return (
      <CheckoutError
        title="Purchase Restricted"
        description="Seller accounts cannot purchase this listing under the current checkout eligibility rules."
      />
    );
  }

  if (listing.status !== "approved") {
    return (
      <CheckoutError
        title="Listing Unavailable"
        description="This listing has not been approved for purchase yet."
      />
    );
  }

  // --------------------------------------------------
  // Order & Payment Submission
  // --------------------------------------------------

  const handleSubmit = async (address: ShippingAddress) => {
    if (submittingRef.current || !listing) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Step 1: Create order.
      const orderResult = await apiRequest<OrderResponse>(
        "/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            listingId,
            shippingAddress: address,
          }),
        }
      );

      if (!orderResult?.orderId) {
        throw new Error("Order creation returned an invalid response.");
      }

      setOrder({
        orderId: orderResult.orderId,
        amount: orderResult.amount,
      });

      setShippingFormShown(false);

      toast.success("Your order has been created.");

      // Step 2: Initiate payment.
      setIsPaymentPending(true);

      try {
        const paymentResult = await apiRequest<PaymentResponse>(
          "/api/payments/initiate",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              orderId: orderResult.orderId,
            }),
          }
        );

        if (!paymentResult?.gatewayUrl) {
          throw new Error("Payment gateway URL was not returned.");
        }

        // Only redirect to explicitly configured HTTPS gateway hosts.
        const gateway = new URL(paymentResult.gatewayUrl);

        const allowedHosts = (
          process.env.NEXT_PUBLIC_PAYMENT_GATEWAY_HOSTS || ""
        )
          .split(",")
          .map((host) => host.trim().toLowerCase())
          .filter(Boolean);

        const trustedGateway =
          gateway.protocol === "https:" &&
          allowedHosts.includes(gateway.hostname.toLowerCase());

        if (!trustedGateway) {
          throw new Error(
            "Payment gateway is not configured as a trusted HTTPS destination. Please contact support."
          );
        }

        window.location.assign(gateway.toString());
      } catch (paymentError: unknown) {
        toast.error(
          `Payment initiation failed: ${getErrorMessage(paymentError)}`
        );
      } finally {
        setIsPaymentPending(false);
      }
    } catch (error: unknown) {
      toast.error(`Order creation failed: ${getErrorMessage(error)}`);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight"
          >
            <div className="rounded-lg bg-primary p-2 text-primary-foreground">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="text-xl">Bechedaw</span>
          </Link>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LockKeyhole className="h-4 w-4 text-green-600" />
            Secure Checkout
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>

          <ChevronRight className="h-4 w-4" />

          <Link
            href="/listings"
            className="transition-colors hover:text-primary"
          >
            Listings
          </Link>

          <ChevronRight className="h-4 w-4" />

          <span className="max-w-[180px] truncate font-medium text-foreground">
            Checkout
          </span>
        </motion.nav>

        {/* Page Heading */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mb-10"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck className="h-4 w-4" />
            Safe & Secure Shopping
          </div>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Complete Your Purchase
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            You are just one step away from owning something great.
            Review your order and complete your checkout.
          </p>
        </motion.div>

        {/* Main Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid items-start gap-8 lg:grid-cols-[1fr_360px]"
        >
          {/* Left Column */}
          <motion.div variants={fadeUp} className="space-y-6">
            {/* Product Card */}
            <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <div className="border-b px-5 py-5 md:px-7">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  <h2 className="font-semibold">Order Details</h2>
                </div>
              </div>

              <div className="p-5 md:p-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <ShoppingBag className="h-10 w-10" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Selected Item
                    </p>

                    <h3 className="break-words text-xl font-bold">
                      {listing.title}
                    </h3>

                    <p className="mt-2 text-sm text-muted-foreground">
                      {listing.seller?.businessName ||
                        listing.seller?.name ||
                        "Verified Seller"}
                    </p>

                    <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-700 dark:text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approved Listing
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-muted-foreground">
                      Item Price
                    </p>
                    <p className="mt-1 text-2xl font-bold text-primary">
                      {formatPrice(listing.price)}
                    </p>
                  </div>
                </div>

                <div className="mt-7 grid gap-3 border-t pt-6 sm:grid-cols-2">
                  <div className="rounded-xl bg-muted/50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span className="text-xs font-medium">Listing ID</span>
                    </div>

                    <p className="break-all font-mono text-xs">
                      {listing._id}
                    </p>
                  </div>

                  <div className="rounded-xl bg-muted/50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-xs font-medium">Availability</span>
                    </div>

                    <p className="text-sm font-semibold text-green-600">
                      Available for purchase
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Shipping Information */}
            <section className="rounded-2xl border bg-card p-5 shadow-sm md:p-7">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Truck className="h-6 w-6" />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">Shipping Information</h2>

                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Provide your delivery address before placing your order.
                  </p>

                  <Button
                    variant="outline"
                    className="mt-5 gap-2"
                    onClick={() => setShippingFormShown(true)}
                    disabled={isSubmitting || !!order}
                  >
                    <MapPin className="h-4 w-4" />
                    {order ? "Address Submitted" : "Add Shipping Address"}
                    {!order && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </div>

                {order && (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
                )}
              </div>
            </section>

            {/* Order Status */}
            <AnimatePresence>
              {order && (
                <motion.section
                  initial={{ opacity: 0, y: 15, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: 10 }}
                  className="overflow-hidden rounded-2xl border border-green-500/30 bg-green-500/5 p-5 md:p-7"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-green-500/15 p-2 text-green-600">
                      <Check className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        Order Successfully Created
                      </h3>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Order #{order.orderId.slice(-8).toUpperCase()}
                      </p>

                      <p className="mt-2 text-sm font-medium">
                        Payment status:{" "}
                        <span className="text-amber-600">
                          Pending verification
                        </span>
                      </p>
                    </div>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right Column */}
          <motion.aside variants={fadeUp} className="space-y-5 lg:sticky lg:top-8">
            <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <div className="bg-primary px-6 py-5 text-primary-foreground">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  <h2 className="font-semibold">Order Summary</h2>
                </div>

                <p className="mt-1 text-sm text-primary-foreground/75">
                  Review your payment details
                </p>
              </div>

              <div className="space-y-5 p-6">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Product</span>
                  <span className="max-w-[170px] truncate text-right font-medium">
                    {listing.title}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">
                    {formatPrice(listing.price)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Delivery Fee
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Not included
                  </span>
                </div>

                <div className="border-t border-dashed pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">Total Amount</span>

                    <span className="text-2xl font-bold text-primary">
                      {formatPrice(listing.price)}
                    </span>
                  </div>
                </div>

                <Button
                  className="h-13 w-full gap-2 text-base font-semibold shadow-md transition-all hover:shadow-lg"
                  size="lg"
                  disabled={isSubmitting || isPaymentPending || !!order}
                  onClick={() => setShippingFormShown(true)}
                >
                  {isSubmitting || isPaymentPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : order ? (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      Order Created
                    </>
                  ) : (
                    <>
                      Continue to Checkout
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </Button>

                <p className="text-center text-xs leading-relaxed text-muted-foreground">
                  Payment will be initiated after your order is created.
                </p>
              </div>
            </section>

            {/* Security Features */}
            <section className="rounded-2xl border bg-card p-5">
              <h3 className="mb-4 text-sm font-semibold">
                Your Purchase Protection
              </h3>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-500/10 p-2 text-green-600">
                    <ShieldCheck className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">Secure Checkout</p>
                    <p className="text-xs text-muted-foreground">
                      Protected payment process
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <LockKeyhole className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">Data Protection</p>
                    <p className="text-xs text-muted-foreground">
                      Your information stays protected
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Truck className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">Delivery Support</p>
                    <p className="text-xs text-muted-foreground">
                      Shipping details attached to your order
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <Link
              href={`/listings/${listing._id}`}
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to listing
            </Link>
          </motion.aside>
        </motion.div>
      </div>

      {/* Shipping Dialog */}
      <Dialog
        open={shippingFormShown}
        onOpenChange={(open) => {
          if (!isSubmitting) {
            setShippingFormShown(open);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl p-0 sm:max-w-lg">
          <div className="border-b p-6">
            <div className="mb-3 inline-flex rounded-xl bg-primary/10 p-3 text-primary">
              <MapPin className="h-6 w-6" />
            </div>

            <DialogTitle className="text-xl font-bold">
              Shipping Address
            </DialogTitle>

            <DialogDescription className="mt-2 text-sm leading-relaxed">
              Enter your delivery information to continue with your purchase.
            </DialogDescription>
          </div>

          <div className="p-6">
            <ShippingForm
              onSubmit={handleSubmit}
              onClose={() => setShippingFormShown(false)}
              isSubmitting={isSubmitting}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
