"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
  XCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

interface Payment {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  gatewayResponse?: unknown;
  createdAt: string;
}

interface PaymentsResponse {
  payments: Payment[];
  total: number;
}

type Filter = "all" | PaymentStatus;

const filters: { label: string; value: Filter }[] = [
  { label: "All payments", value: "all" },
  { label: "Successful", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

const statusStyles: Record<PaymentStatus, string> = {
  unpaid: "text-amber-600",
  paid: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
  failed: "border-red-500/20 bg-red-500/10 text-red-500",
  refunded: "border-border bg-muted text-muted-foreground",
};

const statusIcons: Record<PaymentStatus, typeof CheckCircle2> = {
  unpaid: CheckCircle2,
  paid: CheckCircle2,
  pending: Clock3,
  failed: XCircle,
  refunded: RefreshCw,
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function PaymentSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-3 w-40 rounded bg-muted" />
        </div>
        <div className="h-7 w-24 rounded-full bg-muted" />
      </div>
      <div className="my-5 h-px bg-border" />
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-muted" />
          <div className="h-5 w-28 rounded bg-muted" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-muted" />
      </div>
    </div>
  );
}

function PaymentCard({ payment }: { payment: Payment }) {
  const Icon = statusIcons[payment.status];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CreditCard className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold">
              Transaction #{payment.transactionId || payment._id.slice(-8).toUpperCase()}
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatDate(payment.createdAt)}
            </p>

            <p className="mt-1 truncate text-xs text-muted-foreground">
              Order ID: {payment.orderId}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyles[payment.status]}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {formatLabel(payment.status)}
        </span>
      </div>

      <div className="my-5 border-t border-border" />

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="text-xs text-muted-foreground">Amount paid</p>
            <p className="mt-1 text-lg font-bold tracking-tight">
              {formatPrice(payment.amount)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Payment method</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
              <Wallet className="h-3.5 w-3.5 text-primary" />
              {payment.method || "N/A"}
            </p>
          </div>
        </div>

        <Link
          href={`/dashboard/user/orders/${payment.orderId}`}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          View order
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.article>
  );
}

export default function Page() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const result = await apiRequest<PaymentsResponse>("/payments/me");

      setPayments(result.payments ?? []);
      setTotal(result.total ?? 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your payment history.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchPayments() {
      try {
        const result = await apiRequest<PaymentsResponse>("/payments/me");

        if (!isMounted) return;

        setPayments(result.payments ?? []);
        setTotal(result.total ?? 0);
        setError("");
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your payment history.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void fetchPayments();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const paid = payments.filter((p) => p.status === "paid");
    const pending = payments.filter((p) => p.status === "pending");
    const failed = payments.filter((p) => p.status === "failed");
    const refunded = payments.filter((p) => p.status === "refunded");

    return {
      successful: paid.length,
      pending: pending.length,
      failed: failed.length,
      refunded: refunded.length,
      totalSpent: paid.reduce((sum, payment) => sum + payment.amount, 0),
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesFilter =
        filter === "all" || payment.status === filter;

      const matchesSearch =
        !query ||
        payment.transactionId?.toLowerCase().includes(query) ||
        payment.orderId?.toLowerCase().includes(query) ||
        payment.method?.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [payments, filter, search]);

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
              <span className="text-foreground">Payments</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Payment History
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Track your transactions and manage your payment records.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadPayments()}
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
                Total payments
              </p>
              <CreditCard className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {loading ? "—" : total}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Successful
              </p>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {loading ? "—" : stats.successful}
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
              {loading ? "—" : stats.pending}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground sm:text-sm">
                Total spent
              </p>
              <Wallet className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-xl font-bold tabular-nums sm:text-2xl">
              {loading ? "—" : formatPrice(stats.totalSpent)}
            </p>
          </div>
        </div>

        {/* Payment History */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Transaction history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? "Loading your transactions..."
                : `${filteredPayments.length} ${filteredPayments.length === 1
                  ? "transaction"
                  : "transactions"
                } found`}
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by transaction ID, order ID or method..."
              className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          {/* Filters */}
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
        </section>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            <PaymentSkeleton />
            <PaymentSkeleton />
            <PaymentSkeleton />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-10 text-center">
            <XCircle className="mx-auto h-9 w-9 text-red-500" />
            <h3 className="mt-4 font-semibold">
              Unable to load payments
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadPayments()}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
              <Package className="h-7 w-7 text-muted-foreground" />
            </div>

            <h3 className="mt-5 text-lg font-semibold">
              {payments.length === 0
                ? "No payment records yet"
                : "No matching transactions"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {payments.length === 0
                ? "Your payment transactions will appear here when you make a purchase."
                : "Try another search term or change the payment status filter."}
            </p>

            {payments.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setSearch("");
                }}
                className="mt-5 text-sm font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            ) : (
              <Link
                href="/listings"
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Explore listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <PaymentCard key={payment._id} payment={payment} />
            ))}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}