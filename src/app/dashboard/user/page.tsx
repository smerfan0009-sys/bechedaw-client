"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Heart,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  TrendingUp,
  Truck,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

interface Order {
  _id: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  listingId: string;
  title?: string;
  createdAt: string;
}

interface Review {
  _id: string;
  orderId: string;
  sellerId?: string;
  listingId?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ListResponse<T> {
  orders?: T[];
  reviews?: T[];
  items?: T[];
  total?: number;
  data?:
  | T[]
  | {
    orders?: T[];
    reviews?: T[];
    items?: T[];
    total?: number;
  };
}

type ListPayload<T> = T[] | ListResponse<T>;

interface WishlistResponse {
  listings?: unknown[];
  items?: unknown[];
  total?: number;
  data?:
  | unknown[]
  | {
    listings?: unknown[];
    items?: unknown[];
    total?: number;
  };
}

type WishlistPayload = unknown[] | WishlistResponse;

interface DashboardData {
  orders: Order[];
  totalOrders: number;
  reviews: Review[];
  totalReviews: number;
  wishlistCount: number;
  totalSpent: number;
}

const initialData: DashboardData = {
  orders: [],
  totalOrders: 0,
  reviews: [],
  totalReviews: 0,
  wishlistCount: 0,
  totalSpent: 0,
};

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-500/10 text-amber-600",
  confirmed: "bg-blue-500/10 text-blue-600",
  shipped: "bg-violet-500/10 text-violet-600",
  delivered: "bg-emerald-500/10 text-emerald-600",
  cancelled: "bg-red-500/10 text-red-500",
  refunded: "bg-muted text-muted-foreground",
};

function extractList<T>(
  payload: ListPayload<T> | null | undefined,
  key: "orders" | "reviews",
): { items: T[]; total: number } {
  if (!payload) return { items: [], total: 0 };
  if (Array.isArray(payload)) return { items: payload, total: payload.length };

  const nested = payload.data;
  if (Array.isArray(nested)) {
    return { items: nested, total: payload.total ?? nested.length };
  }

  const nestedObj =
    nested && typeof nested === "object" ? nested : undefined;

  const rawItems =
    payload[key] ??
    nestedObj?.[key] ??
    payload.items ??
    nestedObj?.items ??
    [];

  const total =
    typeof payload.total === "number"
      ? payload.total
      : typeof nestedObj?.total === "number"
        ? nestedObj.total
        : rawItems.length;

  return { items: Array.isArray(rawItems) ? rawItems : [], total };
}

function extractWishlistCount(payload: WishlistPayload | null | undefined): number {
  if (!payload) return 0;
  if (Array.isArray(payload)) return payload.length;

  if (typeof payload.total === "number") return payload.total;

  const nested = payload.data;
  if (Array.isArray(nested)) return nested.length;
  if (nested && typeof nested === "object") {
    if (typeof nested.total === "number") return nested.total;
    const list = nested.listings ?? nested.items;
    if (Array.isArray(list)) return list.length;
  }

  const list = payload.listings ?? payload.items;
  return Array.isArray(list) ? list.length : 0;
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function StatusIcon({ status }: { status: OrderStatus }) {
  const className = "h-3.5 w-3.5";

  switch (status) {
    case "pending":
      return <Clock3 className={className} />;
    case "confirmed":
      return <CheckCircle2 className={className} />;
    case "shipped":
      return <Truck className={className} />;
    case "delivered":
      return <Package className={className} />;
    case "cancelled":
    case "refunded":
      return <CreditCard className={className} />;
  }
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-5">
      <div className="h-4 w-24 rounded bg-muted" />
      <div className="mt-5 h-8 w-32 rounded bg-muted" />
      <div className="mt-3 h-3 w-20 rounded bg-muted" />
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  loading,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof Package;
  loading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-5 text-2xl font-bold tracking-tight tabular-nums">
        {loading ? "—" : value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </motion.div>
  );
}

function SectionHeader({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <Link
        href={href}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        {linkLabel}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  href,
  linkLabel,
}: {
  icon: typeof Package;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border px-5 py-9 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>

      <h3 className="mt-4 text-sm font-semibold">{title}</h3>
      <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
        {description}
      </p>

      <Link
        href={href}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        {linkLabel}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function Page() {
  const [data, setData] = useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    const results = await Promise.allSettled([
      apiRequest<ListPayload<Order>>("/orders/me"),
      apiRequest<ListPayload<Review>>("/reviews/me"),
      apiRequest<WishlistPayload>("/me/wishlist"),
    ]);

    const [ordersResult, reviewsResult, wishlistResult] = results;

    const parsedOrders =
      ordersResult.status === "fulfilled"
        ? extractList(ordersResult.value, "orders")
        : { items: [], total: 0 };

    const parsedReviews =
      reviewsResult.status === "fulfilled"
        ? extractList(reviewsResult.value, "reviews")
        : { items: [], total: 0 };

    const wishlistCount =
      wishlistResult.status === "fulfilled"
        ? extractWishlistCount(wishlistResult.value)
        : 0;

    const totalSpent = parsedOrders.items
      .filter((order) => order.paymentStatus === "paid")
      .reduce((total, order) => total + (Number(order.amount) || 0), 0);

    setData({
      orders: [...parsedOrders.items].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      ),
      totalOrders: parsedOrders.total,
      reviews: [...parsedReviews.items].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      ),
      totalReviews: parsedReviews.total,
      wishlistCount,
      totalSpent,
    });

    const failures = results.filter((result) => result.status === "rejected");

    setError(
      failures.length === 3
        ? "Unable to load dashboard information. Please try again."
        : "",
    );
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchDashboard() {
      try {
        await loadDashboard();
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchDashboard();

    return () => {
      active = false;
    };
  }, [loadDashboard]);

  async function handleRefresh() {
    setLoading(true);
    setError("");

    try {
      await loadDashboard();
    } finally {
      setLoading(false);
    }
  }

  const recentOrders = data.orders.slice(0, 5);
  const recentReviews = data.reviews.slice(0, 5);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              My Account / Overview
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Track your purchases, spending, wishlist and reviews.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-red-500">{error}</p>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              <StatCard
                title="Total Orders"
                value={String(data.totalOrders)}
                description="All purchases placed"
                icon={ShoppingBag}
                loading={loading}
              />

              <StatCard
                title="Total Amount Spent"
                value={formatPrice(data.totalSpent)}
                description="Orders with paid status"
                icon={TrendingUp}
                loading={loading}
              />

              <StatCard
                title="Wishlist Items"
                value={String(data.wishlistCount)}
                description="Items saved for later"
                icon={Heart}
                loading={loading}
              />

              <StatCard
                title="Total Reviews"
                value={String(data.totalReviews)}
                description="Reviews you have submitted"
                icon={Star}
                loading={loading}
              />
            </>
          )}
        </div>

        <section className="space-y-4">
          <SectionHeader
            title="Recent Orders"
            description="Your latest purchases and their current status."
            href="/dashboard/user/orders"
            linkLabel="View all"
          />

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="h-16 rounded-xl bg-muted" />
                ))}
              </div>
            ) : recentOrders.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="Your recent purchases will appear here."
                href="/dashboard/user/orders"
                linkLabel="View orders"
              />
            ) : (
              <div className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Package className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {order.title ||
                            `Order #${order._id.slice(-8).toUpperCase()}`}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-bold">
                          {formatPrice(order.amount)}
                        </p>
                        <span
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[order.status]}`}
                        >
                          <StatusIcon status={order.status} />
                          {formatLabel(order.status)}
                        </span>
                      </div>

                      <Link
                        href={`/dashboard/user/orders/${order._id}`}
                        aria-label="View order details"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <SectionHeader
            title="Recent Reviews"
            description="Your latest feedback and ratings."
            href="/dashboard/user/reviews"
            linkLabel="View all"
          />

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="h-20 rounded-xl bg-muted" />
                ))}
              </div>
            ) : recentReviews.length === 0 ? (
              <EmptyState
                icon={Star}
                title="No reviews yet"
                description="Reviews you submit after receiving orders will appear here."
                href="/dashboard/user/reviews"
                linkLabel="View reviews"
              />
            ) : (
              <div className="divide-y divide-border">
                {recentReviews.map((review) => (
                  <div key={review._id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={`h-4 w-4 ${index < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/30"
                              }`}
                          />
                        ))}
                        <span className="ml-2 text-xs font-semibold">
                          {review.rating}/5
                        </span>
                      </div>

                      <span className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                      {review.comment}
                    </p>

                    <Link
                      href={`/dashboard/user/orders/${review.orderId}`}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      View related order
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
