"use client";

import Link from "next/link";
import { Users, Store, Package, ShoppingBag, Wallet, ArrowUpRight, BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/Charts";

type RecordData = Record<string, unknown>;

function asRecord(value: unknown): RecordData {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as RecordData : {};
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function list(value: unknown): RecordData[] {
  return Array.isArray(value) ? value.map(asRecord) : [];
}

function Breakdown({ title, items }: { title: string; items: [string, number][] }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="text-base font-semibold">{title}</h2>
      <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(90px,1fr))] gap-3">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-muted p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-xl font-bold">{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function AdminOverview({ data, loading, error, retry }: {
  data: unknown; loading: boolean; error: string | null; retry: () => void;
}) {
  const metrics = asRecord(data);
  const sellerStats = asRecord(metrics.sellers);
  const listingStats = asRecord(metrics.listings);
  const cards = [
    { title: "Total users", value: num(metrics.totalUsers).toLocaleString(), icon: Users },
    { title: "Total sellers", value: num(metrics.totalSellers).toLocaleString(), icon: Store },
    { title: "Total listings", value: num(metrics.totalListings).toLocaleString(), icon: Package },
    { title: "Total orders", value: num(metrics.totalOrders).toLocaleString(), icon: ShoppingBag },
    { title: "Total revenue", value: `৳${num(metrics.revenue).toLocaleString()}`, icon: Wallet },
  ];
  const trends = list(metrics.monthlyTrends).map(row => ({
    month: String(row.month), listings: num(row.listings), orders: num(row.orders),
  }));
  const categories = list(metrics.topCategories).map(row => ({
    name: String(row.name), count: num(row.listingCount),
  }));
  const activeSellers = list(metrics.activeSellers);

  if (loading) return (
    <div role="status" aria-label="Loading overview" className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-muted" />)}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted" />
    </div>
  );

  if (error) return (
    <section role="alert" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <h2 className="font-semibold">Unable to load overview</h2>
      <p className="mt-1 text-sm text-muted-foreground">{error}</p>
      <button onClick={retry} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">Try again</button>
    </section>
  );

  return (
    <div className="space-y-6">
      <section aria-label="Platform statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(card => <StatCard key={card.title} title={card.title} value={card.value} icon={card.icon} />)}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown title="Listings by status" items={[
          ["Active", num(listingStats.active)], ["Pending", num(listingStats.pending)], ["Sold", num(listingStats.sold)],
        ]} />
        <Breakdown title="Sellers by status" items={[
          ["Approved", num(sellerStats.approved)], ["Pending", num(sellerStats.pending)],
        ]} />
      </div>

      <section id="analytics" className="scroll-mt-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-tight"><BarChart3 className="size-5" /> Analytics</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Monthly listings and orders" description="Last 12 months" hasData={trends.some(row => row.listings > 0 || row.orders > 0)}>
            <BarChart data={trends} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} width={36} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="listings" name="Listings" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="orders" name="Orders" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Top categories" description="Active listings by category" hasData={categories.length > 0}>
            <BarChart data={categories} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Listings" fill="var(--primary)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartCard>
        </div>
      </section>

      {activeSellers.length > 0 && <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">Active sellers</h2>
        <ul className="mt-3 divide-y divide-border">
          {activeSellers.map((seller, index) => <li key={String(seller._id ?? index)} className="flex justify-between gap-3 py-3 text-sm">
            <span>{String(seller.name ?? "Unnamed seller")}</span>
            <span className="text-muted-foreground">{num(seller.orderCount)} delivered</span>
          </li>)}
        </ul>
        <Link href="/dashboard/admin/sellers" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">View sellers <ArrowUpRight className="size-4" /></Link>
      </section>}
    </div>
  );
}