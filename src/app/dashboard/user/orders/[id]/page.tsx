
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
  Truck,
  UserRound,
  X,
  XCircle,
  Loader2,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { useConfirm } from "@/components/shared/ConfirmDialog";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

interface Person {
  _id?: string;
  name?: string;
  image?: string;
  profileImage?: string;
  phone?: string;
  businessName?: string;
}

interface Listing {
  _id: string;
  title?: string;
  description?: string;
  images?: string[];
  price?: number;
  condition?: string;
  location?: string;
  status?: string;
}

interface ShippingAddress {
  name?: string;
  fullName?: string;
  phone?: string;
  address?: string;
  street?: string;
  city?: string;
  district?: string;
  postalCode?: string;
  [key: string]: unknown;
}

interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt: string;
  listing?: Listing;
  seller?: Person;
  buyer?: Person;
}

interface Review {
  _id: string;
  orderId: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}


const statusConfig: Record<
  OrderStatus,
  { label: string; description: string }
> = {
  pending: {
    label: "Pending",
    description: "Your order is waiting for seller confirmation.",
  },
  confirmed: {
    label: "Confirmed",
    description: "The seller has confirmed your order.",
  },
  shipped: {
    label: "Shipped",
    description: "Your order is on its way.",
  },
  delivered: {
    label: "Delivered",
    description: "Your order has been delivered successfully.",
  },
  cancelled: {
    label: "Cancelled",
    description: "This order has been cancelled.",
  },
  refunded: {
    label: "Refunded",
    description: "The payment for this order has been refunded.",
  },
};

const timeline: {
  status: OrderStatus;
  label: string;
  icon: typeof Package;
}[] = [
    { status: "pending", label: "Order placed", icon: ShoppingBag },
    { status: "confirmed", label: "Order confirmed", icon: CheckCircle2 },
    { status: "shipped", label: "Order shipped", icon: Truck },
    { status: "delivered", label: "Order delivered", icon: Package },
  ];

const statusStyles: Record<OrderStatus, string> = {
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
  confirmed: "border-blue-500/20 bg-blue-500/10 text-blue-600",
  shipped: "border-violet-500/20 bg-violet-500/10 text-violet-600",
  delivered: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  cancelled: "border-red-500/20 bg-red-500/10 text-red-500",
  refunded: "border-border bg-muted text-muted-foreground",
};

const paymentStyles: Record<PaymentStatus, string> = {
  unpaid: "text-amber-600",
  pending: "text-amber-600",
  paid: "text-emerald-600",
  failed: "text-red-500",
  refunded: "text-muted-foreground",
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function label(value?: string) {
  if (!value) return "Not available";
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("-", " ");
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value || "Not provided"}</span>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Package;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <Icon className="h-5 w-5 text-primary" />
        <h2 className="font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Timeline({ status }: { status: OrderStatus }) {
  const currentIndex = timeline.findIndex((item) => item.status === status);
  const isCancelled = status === "cancelled" || status === "refunded";

  if (isCancelled) {
    return (
      <div className="flex items-start gap-3 rounded-xl bg-red-500/5 p-4">
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
        <div>
          <p className="text-sm font-semibold">{label(status)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {statusConfig[status].description}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {timeline.map((item, index) => {
        const completed = index <= currentIndex;
        const Icon = item.icon;

        return (
          <div key={item.status} className="relative flex gap-4">
            {index !== timeline.length - 1 && (
              <div
                className={`absolute left-[15px] top-9 h-9 w-0.5 ${index < currentIndex ? "bg-primary" : "bg-border"
                  }`}
              />
            )}

            <div
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${completed
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
                }`}
            >
              {completed ? (
                <Check className="h-4 w-4" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
            </div>

            <div className="pt-1">
              <p
                className={`text-sm font-semibold ${completed ? "" : "text-muted-foreground"
                  }`}
              >
                {item.label}
              </p>
              {index === currentIndex && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Current order status
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-8 w-48 rounded bg-muted" />
      <div className="h-36 rounded-2xl bg-muted" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-muted" />
        <div className="h-64 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

export default function Page() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<Order>(
        `/orders/${encodeURIComponent(orderId)}`,
      );

      setOrder(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load order details.",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;

    async function fetchOrder() {
      try {
        const result = await apiRequest<Order>(
          `/orders/${encodeURIComponent(orderId)}`,
        );

        if (active) setOrder(result);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load order details.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchOrder();

    return () => {
      active = false;
    };
  }, [orderId]);

  const { confirm: handleConfirm, isOpen } = useConfirm({
    title: "Cancel order?",
    description: "Are you sure you want to cancel this order?",
    onConfirm: async () => {
      setActionLoading(true);
      try {
        await apiRequest<Order>(`/orders/${orderId}/cancel`, {
          method: "PATCH",
        });
        await loadOrder();
        toast.success("Order cancelled successfully.");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Unable to cancel order.",
        );
      } finally {
        setActionLoading(false);
      }
    },
    onCancel: () => {
      // User cancelled the confirmation
    },
  });

  async function handleAction(action: "cancel" | "deliver") {
    if (action === "cancel") {
      if (!isOpen) {
        handleConfirm();
      }
      return;
    }

    try {
      setActionLoading(true);

      await apiRequest<Order>(`/orders/${orderId}/${action}`, {
        method: "PATCH",
      });

      await loadOrder();

      toast.success("Order marked as delivered.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to update order.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  // Check review eligibility and existing review status
  useEffect(() => {
    if (!orderId) return;

    async function checkReviewEligibility() {
      try {
        const result = await apiRequest<{
          eligible: boolean;
          reviewed: boolean;
          review?: Review;
        }>(`/reviews/order/${orderId}`);

        setAlreadyReviewed(result.reviewed);
      } catch {
        setAlreadyReviewed(false);
      }
    }

    void checkReviewEligibility();
  }, [orderId]);

  async function handleSubmitReview() {
    if (reviewRating === 0) {
      toast.error("Please select a rating.");
      return;
    }

    setIsSubmittingReview(true);

    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderId,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });

      setReviewModalOpen(false);
      setReviewRating(0);
      setReviewComment("");
      setAlreadyReviewed(true);
      await loadOrder();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit review.",
      );
    } finally {
      setIsSubmittingReview(false);
    }
  }

  const address = order?.shippingAddress;
  const listing = order?.listing;
  const seller = order?.seller;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-6xl space-y-7">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to orders
        </Link>

        {loading ? (
          <PageSkeleton />
        ) : error || !order ? (
          <div className="rounded-2xl border border-border bg-card px-5 py-14 text-center">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-semibold">
              Unable to load order
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {error || "This order could not be found."}
            </p>
            <button
              onClick={() => void loadOrder()}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <ShoppingBag className="h-4 w-4" />
                  My Orders
                  <span>/</span>
                  Order Details
                </div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Order Details
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Order #{order._id}
                </p>
              </div>

              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold ${statusStyles[order.status]}`}
              >
                <Clock3 className="h-3.5 w-3.5" />
                {label(order.status)}
              </span>
            </div>

            {/* Summary */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-border bg-card p-5 sm:p-7"
            >
              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Order date</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total amount</p>
                  <p className="mt-2 text-xl font-bold">
                    {formatPrice(order.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Payment status
                  </p>
                  <p
                    className={`mt-2 flex items-center gap-2 text-sm font-semibold ${paymentStyles[order.paymentStatus]}`}
                  >
                    <CreditCard className="h-4 w-4" />
                    {label(order.paymentStatus)}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Main content */}
            <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="space-y-5">
                <Section title="Order item" icon={Package}>
                  {listing ? (
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {listing.images?.[0] ? (
                        <img
                          src={listing.images[0]}
                          alt={listing.title || "Listing"}
                          className="h-32 w-full rounded-xl bg-muted object-cover sm:w-36"
                        />
                      ) : (
                        <div className="flex h-32 w-full items-center justify-center rounded-xl bg-muted sm:w-36">
                          <Package className="h-9 w-9 text-muted-foreground" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">
                          {listing.title || "Untitled listing"}
                        </h3>
                        <p className="mt-2 text-sm font-bold text-primary">
                          {formatPrice(listing.price ?? order.amount)}
                        </p>
                        {listing.condition && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Condition: {label(listing.condition)}
                          </p>
                        )}
                        {listing.location && (
                          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {listing.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-muted/50 p-4">
                      <p className="text-sm font-medium">
                        Listing information unavailable
                      </p>
                      <p className="mt-2 break-all text-xs text-muted-foreground">
                        Listing ID: {order.listingId}
                      </p>
                    </div>
                  )}
                </Section>

                <Section title="Order timeline" icon={Clock3}>
                  <Timeline status={order.status} />
                </Section>

                <Section title="Shipping address" icon={MapPin}>
                  {address && Object.keys(address).length > 0 ? (
                    <div className="space-y-2 text-sm">
                      {(address.fullName || address.name) && (
                        <p className="font-semibold">
                          {String(address.fullName || address.name)}
                        </p>
                      )}
                      {address.phone && (
                        <p className="text-muted-foreground">
                          {String(address.phone)}
                        </p>
                      )}
                      {address.address && (
                        <p>{String(address.address)}</p>
                      )}
                      {address.street && (
                        <p>{String(address.street)}</p>
                      )}
                      {(address.city || address.district) && (
                        <p>
                          {[address.city, address.district]
                            .filter(Boolean)
                            .map(String)
                            .join(", ")}
                        </p>
                      )}
                      {address.postalCode && (
                        <p className="text-muted-foreground">
                          Postal code: {String(address.postalCode)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Shipping address is not available.
                    </p>
                  )}
                </Section>
              </div>

              <div className="space-y-5">
                <Section title="Seller information" icon={Store}>
                  <div className="flex items-center gap-3">
                    {seller?.image || seller?.profileImage ? (
                      <img
                        src={seller.image || seller.profileImage}
                        alt={seller.name || "Seller"}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted">
                        <UserRound className="h-5 w-5 text-muted-foreground" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {seller?.businessName || seller?.name || "Seller"}
                      </p>
                      {seller?.name && seller?.businessName && (
                        <p className="text-xs text-muted-foreground">
                          {seller.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border pt-3">
                    <DetailRow label="Seller ID" value={order.sellerId} />
                    {seller?.phone && (
                      <DetailRow label="Phone" value={seller.phone} />
                    )}
                  </div>
                </Section>

                <Section title="Payment summary" icon={CreditCard}>
                  <DetailRow
                    label="Order amount"
                    value={formatPrice(order.amount)}
                  />
                  <DetailRow
                    label="Payment status"
                    value={label(order.paymentStatus)}
                  />
                  <div className="mt-2 border-t border-border pt-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold">Total</span>
                      <span className="text-lg font-bold">
                        {formatPrice(order.amount)}
                      </span>
                    </div>
                  </div>
                </Section>

                {/* Actions */}
                {(order.status === "pending" ||
                  order.status === "shipped") && (
                    <Section title="Order actions" icon={Truck}>
                      <div className="space-y-3">
                        {order.status === "shipped" && order.paymentStatus === "paid" && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => void handleAction("deliver")}
                            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Mark as delivered
                          </button>
                        )}

                        {order.status === "pending" && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => void handleAction("cancel")}
                            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/5 disabled:opacity-50"
                          >
                            <XCircle className="h-4 w-4" />
                            Cancel order
                          </button>
                        )}
                      </div>
                    </Section>
                  )}

                {order.status === "delivered" && (
                  <Section title="Your review" icon={CheckCircle2}>
                    <p className="text-sm text-muted-foreground">
                      Your order has been delivered. Share your experience
                      with the seller.
                    </p>

                    {/* Review modal */}
                    <div className="mt-4">
                      {reviewModalOpen && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                          <div className="bg-card p-8 rounded-2xl w-full max-w-md space-y-6">
                            <h2 className="text-2xl font-bold mb-4">Leave a Review</h2>

                            {alreadyReviewed ? (
                              <p className="text-center text-muted-foreground">
                                You have already reviewed this order.
                              </p>
                            ) : (
                              <div>
                                <div className="flex gap-1">
                                  {Array.from({ length: 5 }, (_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-5 w-5 ${i < reviewRating
                                        ? "text-amber-500"
                                        : "text-muted-foreground/30"
                                        }`}
                                      onClick={() => setReviewRating(i + 1)}
                                      aria-label={`Rating ${i + 1}/5`}
                                    />
                                  ))}
                                </div>

                                <textarea
                                  placeholder="Share your experience with the seller..."
                                  value={reviewComment}
                                  onChange={(e) => setReviewComment(e.target.value)}
                                  rows={4}
                                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/10 resize-none"
                                /></div>
                            )}

                            <div className="flex gap-3 justify-end">
                              <button
                                type="button"
                                onClick={() => setReviewModalOpen(false)}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
                              >
                                <X className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                onClick={handleSubmitReview}
                                disabled={isSubmittingReview}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                              >
                                {isSubmittingReview
                                  ? (
                                    <Loader2 className="size-4 animate-spin" />
                                  )
                                  : <Star className="h-4 w-4" />}
                                Submit
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setReviewModalOpen(true)}
                        className="flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                      >
                        <Star className="h-4 w-4 text-amber-500" />
                        Write a review
                      </button>
                    </div>
                  </Section>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </MotionConfig>
  );
}
