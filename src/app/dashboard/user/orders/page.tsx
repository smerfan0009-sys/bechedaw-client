
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Truck,
  XCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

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
  buyerId: string;
  sellerId: string;
  listingId: string;
  title?: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface OrdersResponse {
  orders: Order[];
  total: number;
}

type Filter = "all" | OrderStatus;

const filters: { label: string; value: Filter }[] = [
  { label: "All Orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  confirmed: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  shipped: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  delivered: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
  refunded: "bg-muted text-muted-foreground border-border",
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function StatusIcon({ status }: { status: OrderStatus }) {
  const iconClass = "h-3.5 w-3.5";

  switch (status) {
    case "pending":
      return <Clock3 className={iconClass} />;
    case "confirmed":
      return <CheckCircle2 className={iconClass} />;
    case "shipped":
      return <Truck className={iconClass} />;
    case "delivered":
      return <CheckCircle2 className={iconClass} />;
    case "cancelled":
    case "refunded":
      return <XCircle className={iconClass} />;
  }
}

function OrderSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="h-3 w-36 rounded bg-muted" />
        </div>
        <div className="h-7 w-24 rounded-full bg-muted" />
      </div>
      <div className="my-5 h-px bg-border" />
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-muted" />
          <div className="h-5 w-28 rounded bg-muted" />
        </div>
        <div className="h-9 w-32 rounded-lg bg-muted" />
      </div>
    </div>
  );
}

function OrderCard({
  order,
  onMarkDelivered,
  onLeaveReview,
}: {
  order: Order;
  onMarkDelivered?: () => void;
  onLeaveReview?: () => void;
}) {
  const isShipped = order.status === "shipped";
  const isDelivered = order.status === "delivered";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Package className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold">
              Order #{order._id.slice(-8).toUpperCase()}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(order.createdAt)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {order.title || `Listing ID: ${order.listingId}`}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyles[order.status]}`}
        >
          <StatusIcon status={order.status} />
          {formatLabel(order.status)}
        </span>
      </div>

      <div className="my-5 border-t border-border" />

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="text-xs text-muted-foreground">Total amount</p>
            <p className="mt-1 text-lg font-bold tracking-tight">
              {formatPrice(order.amount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Payment status</p>
            <p
              className={`mt-2 flex items-center gap-1.5 text-sm font-semibold ${paymentStyles[order.paymentStatus]}`}
            >
              <CreditCard className="h-3.5 w-3.5" />
              {formatLabel(order.paymentStatus)}
            </p>
          </div>
        </div>

        <Link
          href={`/dashboard/user/orders/${order._id}`}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          View details
          <ArrowRight className="h-4 w-4" />
        </Link>

        {/* Action buttons */}
        {isShipped && (
          <button
            type="button"
            onClick={onMarkDelivered}
            disabled={!!onMarkDelivered} // placeholder for loading state
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </button>
        )}

        {isDelivered && !onLeaveReview && (
          <button
            type="button"
            onClick={onLeaveReview}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
          >
            <Star className="h-4 w-4 text-amber-500" />
          </button>
        )}
      </div>
    </motion.article>
  );
}

export default function Page() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const result = await apiRequest<OrdersResponse>("/orders/me");

      setOrders(result.orders ?? []);
      setTotal(result.total ?? 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handleMarkDelivered = useCallback(async (orderId: string) => {
    try {
      await apiRequest<Order>(`/orders/${orderId}/deliver`, {
        method: "PATCH",
      });
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to mark order as delivered.",
      );
    }
  }, [loadOrders]);

  const handleLeaveReview = useCallback(async (orderId: string) => {
    try {
      // Navigate to reviews page with orderId query param
      router.push(`/dashboard/user/reviews?orderId=${orderId}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to open review form.",
      );
    }
  }, [router]);

  useEffect(() => {
    let isMounted = true;

    async function fetchOrders() {
      try {
        const result = await apiRequest<OrdersResponse>("/orders/me");

        if (!isMounted) return;

        setOrders(result.orders ?? []);
        setTotal(result.total ?? 0);
        setError("");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your orders.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void fetchOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  const deliveredCount = orders.filter(
    (order) => order.status === "delivered",
  ).length;

  const pendingCount = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const shippedCount = orders.filter(
    (order) => order.status === "shipped",
  ).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-6xl space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <ShoppingBag className="h-4 w-4" />
              My Account
              <span>/</span>
              <span className="text-foreground">My Orders</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Track and manage all your purchases in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Total orders
              </p>
              <ShoppingBag className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {loading ? "—" : total}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Pending
              </p>
              <Clock3 className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {loading ? "—" : pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Shipped
              </p>
              <Truck className="h-4 w-4 text-violet-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {loading ? "—" : shippedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Delivered
              </p>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {loading ? "—" : deliveredCount}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Order history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? "Loading your orders..."
                : `${filteredOrders.length} ${filteredOrders.length === 1 ? "order" : "orders"
                } found`}
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${filter === item.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            <OrderSkeleton />
            <OrderSkeleton />
            <OrderSkeleton />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-10 text-center">
            <XCircle className="mx-auto h-9 w-9 text-red-500" />
            <h3 className="mt-4 font-semibold">Unable to load orders</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
              <Package className="h-7 w-7 text-muted-foreground" />
            </div>

            <h3 className="mt-5 text-lg font-semibold">
              {orders.length === 0 ? "No orders yet" : "No matching orders"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {orders.length === 0
                ? "Your purchases will appear here once you place your first order."
                : `You don't have any ${filter} orders right now.`}
            </p>

            {orders.length === 0 ? (
              <Link
                href="/listings"
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Explore listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-5 text-sm font-semibold text-primary hover:underline"
              >
                View all orders
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onMarkDelivered={() => handleMarkDelivered(order._id)}
                onLeaveReview={() => handleLeaveReview(order._id)}
              />
            ))}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
