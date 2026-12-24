"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequestWithMeta } from "@/lib/api";
import { type AdminOrder, orderStatuses, paymentStatuses, formatDate, personName, StatusBadge } from "./admin-order-types";

const initial = { search: "", status: "", paymentStatus: "", startDate: "", endDate: "", sort: "createdAt", order: "-1" };
const field = "rounded-md border bg-background px-3 py-2 text-sm";
export default function AdminOrders() {
  const [draft, setDraft] = useState(initial);
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AdminOrder[]>([]);
  const [meta, setMeta] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  function beginLoad() { setLoading(true); setError(""); }
  useEffect(() => {
    let live = true;
    const params = new URLSearchParams({ ...filters, page: String(page), limit: "10" });
    for (const [key, value] of [...params.entries()]) if (!value) params.delete(key);
    apiRequestWithMeta<AdminOrder[]>("/admin/orders?" + params.toString()).then(result => {
      if (!live) return;
      setRows(result.data);
      if (result.meta) setMeta(result.meta);
    }).catch((err: unknown) => {
      if (live) setError(err instanceof Error ? err.message : "Could not load orders.");
    }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [filters, page, refresh]);
  const change = (key: keyof typeof initial, value: string) => setDraft(previous => ({ ...previous, [key]: value }));
  return <main className="space-y-6 p-4 md:p-6">
    <header><h1 className="text-2xl font-semibold">Order management</h1><p className="text-sm text-muted-foreground">Review orders and payment information.</p></header>
    <form className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2 xl:grid-cols-4" onSubmit={e => {
      e.preventDefault(); beginLoad(); setPage(1); setFilters({ ...draft });
    }}>
      <label className="grid gap-1 text-sm">Search order ID or user<input className={field} value={draft.search} onChange={e => change("search", e.target.value)} /></label>
      <label className="grid gap-1 text-sm">Order status<select className={field} value={draft.status} onChange={e => change("status", e.target.value)}><option value="">All</option>{orderStatuses.map(s => <option key={s}>{s}</option>)}</select></label>
      <label className="grid gap-1 text-sm">Payment status<select className={field} value={draft.paymentStatus} onChange={e => change("paymentStatus", e.target.value)}><option value="">All</option>{paymentStatuses.map(s => <option key={s}>{s}</option>)}</select></label>
      <label className="grid gap-1 text-sm">Sort by<select className={field} value={draft.sort} onChange={e => change("sort", e.target.value)}><option value="createdAt">Date</option><option value="amount">Amount</option><option value="status">Order status</option><option value="paymentStatus">Payment status</option></select></label>
      <label className="grid gap-1 text-sm">From<input type="date" className={field} value={draft.startDate} onChange={e => change("startDate", e.target.value)} /></label>
      <label className="grid gap-1 text-sm">To<input type="date" className={field} value={draft.endDate} min={draft.startDate || undefined} onChange={e => change("endDate", e.target.value)} /></label>
      <label className="grid gap-1 text-sm">Direction<select className={field} value={draft.order} onChange={e => change("order", e.target.value)}><option value="-1">Descending</option><option value="1">Ascending</option></select></label>
      <div className="flex items-end gap-2"><button className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Apply</button><button type="button" className={field} onClick={() => { setDraft(initial); setFilters({ ...initial }); beginLoad(); setPage(1); }}>Reset</button></div>
    </form>
    {loading ? <div role="status" aria-label="Loading orders" className="space-y-3">{[1, 2, 3, 4].map(n => <div key={n} className="h-14 animate-pulse rounded-lg bg-muted" />)}</div> :
      error ? <div role="alert" className="rounded-lg border p-4">{error} <button className="underline" onClick={() => { beginLoad(); setRefresh(n => n + 1); }}>Try again</button></div> :
      !rows.length ? <p className="rounded-lg border p-6 text-muted-foreground">No orders found.</p> :
      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm"><thead className="bg-muted"><tr>{["Order ID", "Listing", "Buyer", "Seller", "Amount", "Order status", "Payment", "Date", "Action"].map(h => <th key={h} className="whitespace-nowrap p-3 font-medium">{h}</th>)}</tr></thead>
      <tbody>{rows.map(o => <tr key={o._id} className="border-t"><td className="p-3 font-mono text-xs">{o._id}</td><td className="p-3">{o.listing?.title || o.listingId}</td><td className="p-3">{personName(o.buyer, o.buyerId)}</td><td className="p-3">{personName(o.seller, o.sellerId)}</td><td className="p-3">{o.amount}</td><td className="p-3"><StatusBadge value={o.status} /></td><td className="p-3"><StatusBadge value={o.paymentStatus} />{o.payment?.method && <div className="mt-1 text-xs text-muted-foreground">{o.payment.method}</div>}</td><td className="whitespace-nowrap p-3">{formatDate(o.createdAt)}</td><td className="p-3"><Link className="text-primary underline" href={"/dashboard/admin/orders/" + o._id}>View</Link></td></tr>)}</tbody></table></div>}
    {!loading && !error && <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><span>{meta.total} orders · Page {meta.page} of {Math.max(1, meta.pages)}</span><div className="flex gap-2"><button className={field} disabled={page <= 1} onClick={() => { beginLoad(); setPage(p => p - 1); }}>Previous</button><button className={field} disabled={page >= meta.pages} onClick={() => { beginLoad(); setPage(p => p + 1); }}>Next</button></div></div>}
  </main>;
}

