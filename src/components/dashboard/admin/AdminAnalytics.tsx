"use client";

import { useEffect, useState } from "react";
import { Users, Store, Package, Wallet, ClipboardList } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/dashboard/Charts";
import StatCard from "@/components/dashboard/StatCard";
import { apiRequest } from "@/lib/api";

type Metrics = {
  totalUsers?: number;
  totalSellers?: number;
  totalListings?: number;
  totalOrders?: number;
  revenue?: number;
  sellers?: { pending?: number; approved?: number };
  listings?: { active?: number; pending?: number; sold?: number };
  monthlyTrends?: { month: string; listings: number; orders: number }[];
  topCategories?: { _id: string; name: string; listingCount: number }[];
};

const count = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? value.toLocaleString("en-BD") : "Unavailable";
const currency = (value: number | undefined) =>
  typeof value === "number" && Number.isFinite(value)
    ? new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(value)
    : "Unavailable";
const monthLabel = (month: string) => {
  const date = new Date(month + "-01T00:00:00Z");
  return Number.isNaN(date.getTime()) ? month : date.toLocaleDateString("en", { month: "short", year: "2-digit", timeZone: "UTC" });
};

export default function AdminAnalytics() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<Metrics>("/analytics/admin/metrics")
      .then(data => { if (active) setMetrics(data); })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load analytics.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  const retry = () => {
    setLoading(true);
    setError(null);
    setAttempt(value => value + 1);
  };

  const trends = Array.isArray(metrics?.monthlyTrends)
    ? metrics.monthlyTrends.filter(row => /^\d{4}-\d{2}$/.test(row.month) && Number.isFinite(row.listings) && Number.isFinite(row.orders))
      .slice().sort((a, b) => a.month.localeCompare(b.month)).map(row => ({ ...row, label: monthLabel(row.month) }))
    : [];
  const categories = Array.isArray(metrics?.topCategories)
    ? metrics.topCategories.filter(row => typeof row.name === "string" && Number.isFinite(row.listingCount))
    : [];
  const distribution = metrics?.listings
    ? (["active", "pending", "sold"] as const).flatMap(status => {
      const value = metrics.listings?.[status];
      return typeof value === "number" && Number.isFinite(value) ? [{ status, count: value }] : [];
    }) : [];

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Platform analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">Platform totals and monthly activity from the admin metrics report.</p>
      </header>
      {loading ? (
        <div role="status" aria-label="Loading analytics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />)}
          <div className="h-80 animate-pulse rounded-2xl bg-muted sm:col-span-2 xl:col-span-4" />
        </div>
      ) : error ? (
        <section role="alert" className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-semibold">Unable to load analytics</h2>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <button onClick={retry} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Try again</button>
        </section>
      ) : metrics ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total revenue" value={currency(metrics.revenue)} icon={Wallet} />
            <StatCard title="Total users" value={count(metrics.totalUsers)} icon={Users} />
            <StatCard title="Total sellers" value={count(metrics.totalSellers)} icon={Store} />
            <StatCard title="Total listings" value={count(metrics.totalListings)} icon={Package} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {(["orders", "listings"] as const).map(key => (
              <ChartCard key={key} title={key === "orders" ? "Monthly orders" : "Monthly listings"}
                description="Activity by month." hasData={trends.length > 0}>
                <BarChart data={trends} margin={{ top: 8, right: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} domain={[0, "auto"]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey={key} name={key === "orders" ? "Orders" : "Listings"} fill="var(--primary)" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ChartCard>
            ))}
            <ChartCard title="Listing status" description="Counts for statuses included in the report." hasData={distribution.length > 0}>
              <BarChart data={distribution} margin={{ top: 8, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} domain={[0, "auto"]} />
                <Tooltip />
                <Bar dataKey="count" name="Listings" fill="var(--primary)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ChartCard>
            <ChartCard title="Popular categories" description="Top categories by listing count." hasData={categories.length > 0}>
              <BarChart data={categories} layout="vertical" margin={{ top: 8, right: 16, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} domain={[0, "auto"]} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="listingCount" name="Listings" fill="var(--primary)" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ChartCard>
          </div>
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><ClipboardList className="size-5" /> Seller applications</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {(["pending", "approved"] as const).map(status => (
                <div key={status} className="rounded-xl bg-muted p-4">
                  <dt className="capitalize text-sm text-muted-foreground">{status}</dt>
                  <dd className="mt-1 text-xl font-semibold">{count(metrics.sellers?.[status])}</dd>
                </div>
              ))}
            </dl>
          </section>
          <p className="text-sm text-muted-foreground">The report provides total revenue and current application counts. Monthly revenue and approval trends are unavailable.</p>
        </>
      ) : <p className="text-sm text-muted-foreground">No analytics report is available.</p>}
    </main>
  );
}
