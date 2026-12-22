"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Clock3, Package, RefreshCw,
  ShoppingBag, TrendingUp, Truck, Wallet,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

type StatusCounts = Record<string, number>;
interface Listing {
  _id: string;
  title: string;
  price: number;
  status: string;
  createdAt: string;
}
interface Order {
  _id: string;
  listingTitle?: string;
  amount: number;
  status: string;
  createdAt: string;
}
interface Metrics {
  listings: { total: number; active: number; pending: number; sold: number; statuses: StatusCounts };
  orders: { total: number; pendingShipments: number; statuses: StatusCounts };
  revenue: number;
  recentOrders: Order[];
  recentListings: Listing[];
  monthlyTrend: { month: string; revenue: number; orders: number }[];
}

const currency = (value: number) => new Intl.NumberFormat("en-BD", {
  style: "currency", currency: "BDT", maximumFractionDigits: 0,
}).format(value);
const date = (value: string) => {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Date unavailable" :
    new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
};
const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function StatusOverview({ title, counts }: { title: string; counts: StatusCounts }) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {total === 0 ? <p className="mt-4 text-sm text-muted-foreground">No activity yet.</p> : (
        <div className="mt-4 space-y-4">
          {Object.entries(counts).map(([status, count]) => (
            <div key={status}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span>{label(status)}</span><span className="text-muted-foreground">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${count / total * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div aria-label="Loading seller overview" role="status" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

export default function SellerOverview() {
  const [data, setData] = useState<Metrics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await apiRequest<Metrics>("/analytics/seller/metrics", { signal, cache: "no-store" });
      if (!signal?.aborted) {
        setData(result);
        setError("");
      }
    } catch (err) {
      if (!signal?.aborted) setError(err instanceof Error ? err.message : "Unable to load seller overview.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let controller = new AbortController();
    const initialSignal = controller.signal;
    void Promise.resolve().then(() => {
      if (!initialSignal.aborted) void refresh(initialSignal);
    });
    const onFocus = () => {
      controller.abort();
      controller = new AbortController();
      void refresh(controller.signal);
    };
    window.addEventListener("focus", onFocus);
    return () => {
      controller.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  const stats = data ? [
    { title: "Total Listings", value: data.listings.total, icon: Package },
    { title: "Active Listings", value: data.listings.active, icon: CheckCircle2 },
    { title: "Pending Listings", value: data.listings.pending, icon: Clock3 },
    { title: "Sold Listings", value: data.listings.sold, icon: ShoppingBag },
    { title: "Orders Received", value: data.orders.total, icon: ShoppingBag },
    { title: "Sales Revenue", value: currency(data.revenue), icon: Wallet },
    { title: "Pending Shipments", value: data.orders.pendingShipments, icon: Truck },
  ] : [];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Seller Overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your listings, sales and order activity at a glance.</p>
        </div>
        <Link href="/dashboard/seller/listings/create" className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
          Create Listing
        </Link>
      </div>
      {loading ? <Skeleton /> : error ? (
        <div role="alert" className="rounded-2xl border border-border bg-card p-6">
          <p className="font-medium">Couldn’t load your overview</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <button type="button" onClick={() => { setLoading(true); void refresh(); }} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
            <RefreshCw className="size-4" /> Retry
          </button>
        </div>
      ) : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ title, value, icon: Icon }) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground">{title}</span>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
              </div>
            ))}
          </div>
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-5 text-primary" />
              <h2 className="font-semibold">Monthly Sales Revenue</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Paid, delivered orders by order month over the last 12 months.</p>
            {data.monthlyTrend.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">No completed sales in this period.</p> : (
              <div className="mt-6 flex items-end gap-2 overflow-x-auto pb-2">
                {data.monthlyTrend.map(({ month, revenue }) => (
                  <div key={month} className="flex min-w-16 flex-1 flex-col items-center gap-2">
                    <span className="text-xs text-muted-foreground">{currency(revenue)}</span>
                    <div className="flex h-32 w-full items-end justify-center rounded-lg bg-muted/50">
                      <div className="w-3/4 rounded-t-lg bg-primary" style={{ height: `${revenue / Math.max(...data.monthlyTrend.map(item => item.revenue), 1) * 100}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{month}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <StatusOverview title="Order Status Overview" counts={data.orders.statuses} />
            <StatusOverview title="Listing Status Overview" counts={data.listings.statuses} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">Recent Orders</h2>
                <Link href="/dashboard/seller/sales" className="inline-flex items-center gap-1 text-sm text-primary">View sales <ArrowRight className="size-4" /></Link>
              </div>
              {data.recentOrders.length === 0 ? <p className="mt-5 text-sm text-muted-foreground">No orders received yet.</p> : (
                <div className="mt-4 divide-y divide-border">
                  {data.recentOrders.map(order => (
                    <div key={order._id} className="flex justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{order.listingTitle || "Listing unavailable"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{date(order.createdAt)} · {label(order.status)}</p>
                      </div>
                      <span className="shrink-0 text-sm font-medium">{currency(order.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">Recent Listings</h2>
                <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1 text-sm text-primary">View listings <ArrowRight className="size-4" /></Link>
              </div>
              {data.recentListings.length === 0 ? <p className="mt-5 text-sm text-muted-foreground">No listings yet.</p> : (
                <div className="mt-4 divide-y divide-border">
                  {data.recentListings.map(listing => (
                    <div key={listing._id} className="flex justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{listing.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{date(listing.createdAt)} · {label(listing.status)}</p>
                      </div>
                      <span className="shrink-0 text-sm font-medium">{currency(listing.price)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  );
}
