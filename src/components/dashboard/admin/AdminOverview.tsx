"use client";

import Link from "next/link";
import { Users, Store, Package, ShoppingBag, Wallet, ArrowUpRight, Tags, ReceiptText, Star, BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/Charts";
import EmptyState from "@/components/shared/EmptyState";

type RecordData = Record<string, unknown>;

function asRecord(value: unknown): RecordData {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as RecordData : {};
}

function numberValue(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function namedRows(value: unknown): RecordData[] {
  return Array.isArray(value) ? value.map(asRecord).filter(row => typeof row.name === "string") : [];
}

const destinations = [
  { path: "users", title: "Users", icon: Users },
  { path: "sellers", title: "Sellers", icon: Store },
  { path: "listings", title: "Listings", icon: Package },
  { path: "categories", title: "Categories", icon: Tags },
  { path: "orders", title: "Orders", icon: ShoppingBag },
  { path: "transactions", title: "Transactions", icon: ReceiptText },
  { path: "reviews", title: "Reviews", icon: Star },
];

export default function AdminOverview({ data, loading, error, retry }: {
  data: unknown; loading: boolean; error: string | null; retry: () => void;
}) {
  const metrics = asRecord(data);
  const cards = [
    { title: "Total users", key: "totalUsers", icon: Users },
    { title: "Total sellers", key: "totalSellers", icon: Store },
    { title: "Approved listings", key: "totalListings", icon: Package },
    { title: "Total orders", key: "totalOrders", icon: ShoppingBag },
    { title: "Revenue", key: "revenue", icon: Wallet },
  ].flatMap(card => {
    const value = numberValue(metrics[card.key]);
    return value === undefined ? [] : [{ ...card, value }];
  });
  const yearly = [
    { period: "Last year", users: numberValue(metrics.usersLastYear), orders: numberValue(metrics.ordersLastYear) },
    { period: "This year", users: numberValue(metrics.usersThisYear), orders: numberValue(metrics.ordersThisYear) },
  ];
  const categories = namedRows(metrics.topCategories).flatMap(row => {
    const count = numberValue(row.listingCount);
    return count === undefined ? [] : [{ name: String(row.name), count }];
  });
  const sellers = namedRows(metrics.activeSellers);

  if (loading) return (
    <div role="status" aria-label="Loading overview" className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-muted" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map(i => <div key={i} className="h-72 animate-pulse rounded-2xl border border-border bg-muted" />)}
      </div>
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
      <section aria-label="Platform statistics">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Platform statistics</h2>
        {cards.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(card => <StatCard key={card.key} title={card.title} value={card.value.toLocaleString()} icon={card.icon} />)}
        </div> : <EmptyState title="No statistics available" description="Platform metrics will appear when available." />}
      </section>
      <section id="analytics" className="scroll-mt-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-tight"><BarChart3 className="size-5" /> Analytics</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Users and orders" description="Annual platform totals" hasData={yearly.some(row => row.users !== undefined || row.orders !== undefined)}>
            <BarChart data={yearly} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} width={36} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="users" name="Users" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="orders" name="Orders" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartCard>
          <ChartCard title="Top categories" description="Listings by category" hasData={categories.length > 0}>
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
      {sellers.length > 0 && <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">Active sellers</h2>
        <ul className="mt-3 divide-y divide-border">
          {sellers.map((seller, index) => <li key={String(seller._id ?? index)} className="py-3 text-sm">{String(seller.name)}</li>)}
        </ul>
        <Link href="/dashboard/admin/sellers" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">View sellers <ArrowUpRight className="size-4" /></Link>
      </section>}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">Manage platform</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map(({ path, title, icon: Icon }) => <Link key={path} href={"/dashboard/admin/" + path} className="flex items-center gap-3 rounded-lg border border-border px-3 py-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
            <Icon className="size-4 text-muted-foreground" /><span className="flex-1">{title}</span><ArrowUpRight className="size-4 text-muted-foreground" />
          </Link>)}
          <a href="#analytics" className="flex items-center gap-3 rounded-lg border border-border px-3 py-3 text-sm font-medium transition-colors hover:bg-muted"><BarChart3 className="size-4 text-muted-foreground" /> Analytics</a>
        </div>
      </section>
    </div>
  );
}
