"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Package, ShoppingBag, Truck, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/Charts";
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

const taka = (value: number) => `৳${value.toLocaleString()}`;
const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
const date = (value: string) => {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Date unavailable" :
    new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
};

function Breakdown({ title, counts }: { title: string; counts: StatusCounts }) {
  const items = Object.entries(counts);
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="text-base font-semibold">{title}</h2>
      {items.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No activity yet.</p> : (
        <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(90px,1fr))] gap-3">
          {items.map(([status, count]) => (
            <div key={status} className="rounded-xl bg-muted p-3">
              <dt className="text-xs text-muted-foreground">{label(status)}</dt>
              <dd className="mt-1 text-xl font-bold">{count.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function RecentList({ title, href, linkText, empty, rows }: {
  title: string;
  href: string;
  linkText: string;
  empty: string;
  rows: { id: string; name: string; meta: string; amount: number }[];
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">{empty}</p> : (
        <ul className="mt-3 divide-y divide-border">
          {rows.map(row => (
            <li key={row.id} className="flex justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{row.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{row.meta}</p>
              </div>
              <span className="shrink-0 font-medium">{taka(row.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      <Link href={href} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
        {linkText} <ArrowUpRight className="size-4" />
      </Link>
    </section>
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

  if (loading) return (
    <div role="status" aria-label="Loading overview" className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-muted" />)}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted" />
    </div>
  );

  if (error || !data) return (
    <section role="alert" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="font-semibold">Unable to load overview</h2>
      <p className="mt-1 text-sm text-muted-foreground">{error || "No data received."}</p>
      <button type="button" onClick={() => { setLoading(true); void refresh(); }} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Try again</button>
    </section>
  );

  const cards = [
    { title: "Total listings", value: data.listings.total.toLocaleString(), icon: Package },
    { title: "Orders received", value: data.orders.total.toLocaleString(), icon: ShoppingBag },
    { title: "Sales revenue", value: taka(data.revenue), icon: Wallet },
    { title: "Pending shipments", value: data.orders.pendingShipments.toLocaleString(), icon: Truck },
  ];
  const hasTrend = data.monthlyTrend.some(row => row.orders > 0 || row.revenue > 0);

  return (
    <div className="space-y-6">
      <section aria-label="Seller statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => <StatCard key={card.title} title={card.title} value={card.value} icon={card.icon} />)}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown title="Listings by status" counts={data.listings.statuses} />
        <Breakdown title="Orders by status" counts={data.orders.statuses} />
      </div>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-tight"><BarChart3 className="size-5" /> Analytics</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Monthly revenue" description="Paid, delivered orders, last 12 months" hasData={hasTrend}>
            <BarChart data={data.monthlyTrend} margin={{ top: 8, right: 12, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis width={56} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="revenue" name="Revenue (৳)" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Monthly sales" description="Completed orders, last 12 months" hasData={hasTrend}>
            <BarChart data={data.monthlyTrend} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} width={36} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="orders" name="Orders" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentList title="Recent orders" href="/dashboard/seller/sales" linkText="View sales" empty="No orders received yet."
          rows={data.recentOrders.map(order => ({
            id: order._id,
            name: order.listingTitle || "Listing unavailable",
            meta: `${date(order.createdAt)} · ${label(order.status)}`,
            amount: order.amount,
          }))} />
        <RecentList title="Recent listings" href="/dashboard/seller/listings" linkText="View listings" empty="No listings yet."
          rows={data.recentListings.map(listing => ({
            id: listing._id,
            name: listing.title,
            meta: `${date(listing.createdAt)} · ${label(listing.status)}`,
            amount: listing.price,
          }))} />
      </div>
    </div>
  );
}