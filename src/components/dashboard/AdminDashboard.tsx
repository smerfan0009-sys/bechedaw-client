"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type Section = "overview" | "users" | "sellers" | "listings" | "categories" | "orders" | "transactions" | "reviews";
type Row = Record<string, unknown>;
type Action = { label: string; path: string; method: string; category?: Row; reason?: boolean };
const endpoints: Partial<Record<Section, string>> = {
  overview: "/analytics/admin/metrics", sellers: "/seller-applications",
  listings: "/listings", categories: "/categories", transactions: "/payments/admin/all"
};
const titles: Record<Section, string> = {
  overview: "Overview & Analytics", users: "Manage Users", sellers: "Manage Sellers",
  listings: "Manage Listings", categories: "Manage Categories", orders: "Manage Orders",
  transactions: "Manage Transactions", reviews: "Manage Reviews"
};
const button = "rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50";
const input = "rounded-lg border border-border bg-background px-3 py-2 text-sm";
function label(value: unknown): string {
  if (value == null) return "—";
  if (typeof value === "object") {
    const obj = value as Row;
    return String(obj.name ?? obj.email ?? obj.title ?? JSON.stringify(value));
  }
  return String(value);
}
function rows(value: unknown): Row[] {
  if (Array.isArray(value)) return value as Row[];
  if (value && typeof value === "object") {
    const obj = value as Row;
    for (const key of ["payments", "listings", "categories", "applications", "items", "results", "data"]) {
      if (Array.isArray(obj[key])) return obj[key] as Row[];
    }
  }
  return [];
}
function id(row: Row) { return String(row._id ?? row.id ?? row.slug ?? ""); }

export default function AdminDashboard({ section }: { section: Section }) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<Action | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    const endpoint = endpoints[section];
    queueMicrotask(() => { if (active) { setLoading(true); setError(""); setData(null); } });
    if (!endpoint) { queueMicrotask(() => { if (active) setLoading(false); }); return () => { active = false; }; }
    apiRequest<unknown>(endpoint).then(result => {
      if (active) setData(result);
    }).catch(err => {
      if (active) {
        const errMsg = err instanceof Error ? err.message : "Unable to load data.";
        if (err instanceof Error && err.message.includes("401")) {
          toast.error("Session expired. Please log in again.");
        } else if (err instanceof Error && err.message.includes("403")) {
          toast.error("Insufficient permissions to access admin dashboard.");
        } else {
          toast.error(errMsg);
        }
        setError(errMsg);
      }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [section, revision]);
  function open(next: Action) {
    setName(String(next.category?.name ?? ""));
    setSlug(String(next.category?.slug ?? ""));
    setImage(String(next.category?.image ?? ""));
    setReason(""); setAction(next);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!action) return;
    setBusy(true);
    try {
      const body = action.category || action.label === "Create category"
        ? { name, slug, image } : action.reason ? { reason } : undefined;
      await apiRequest(action.path, { method: action.method, ...(body ? { body: JSON.stringify(body) } : {}) });
      toast.success("Action completed.");
      setAction(null); setRevision(v => v + 1);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Action failed.";
      toast.error(errMsg);
    } finally { setBusy(false); }
  }
  const obj = (data && typeof data === "object" ? data : {}) as Row;
  const all = rows(data);
  const statuses = [...new Set(all.map(r => String(r.status ?? r.isActive ?? "")).filter(Boolean))];
  const filtered = all.filter(r => JSON.stringify(r).toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || String(r.status ?? r.isActive ?? "") === filter));
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const current = Math.min(page, pageCount);
  const metrics = [["Total users", "totalUsers"], ["Total sellers", "totalSellers"], ["Total listings", "totalListings"], ["Total orders", "totalOrders"], ["Revenue", "revenue"]];
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-semibold tracking-tight">{titles[section]}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Admin dashboard</p></div>
      {section === "categories" && <button className={button} onClick={() => open({ label: "Create category", path: "/categories", method: "POST" })}>Create category</button>}
    </div>
    {!endpoints[section] ? <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">The admin {section} API is currently unavailable.</div>
      : loading ? <div className="space-y-3" aria-label="Loading">{[1, 2, 3].map(i => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />)}</div>
        : error ? <div className="rounded-2xl border border-border bg-card p-6"><p role="alert">{error}</p><button className={button + " mt-3"} onClick={() => setRevision(v => v + 1)}>Retry</button></div>
          : section === "overview" ? <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map(([title, key]) =>
              <div key={key} className="rounded-2xl border border-border bg-card p-5"><p className="text-sm text-muted-foreground">{title}</p><p className="mt-2 text-2xl font-semibold">{label(obj[key])}</p></div>)}</div>
            {[["Top categories", "topCategories"], ["Active sellers", "activeSellers"]].map(([title, key]) =>
              <section key={key} className="rounded-2xl border border-border bg-card p-5"><h2 className="mb-3 font-semibold">{title}</h2>
                {rows(obj[key]).length ? rows(obj[key]).map((r, i) => <div key={i} className="flex justify-between border-t border-border py-3 text-sm"><span>{label(r.name)}</span><span>{label(r.listingCount ?? r.orderCount)}</span></div>) : <p className="text-sm text-muted-foreground">No data available.</p>}
              </section>
            )}
          </> : <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap gap-3">
              <input className={input + " min-w-0 flex-1"} placeholder="Search" aria-label="Search" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
              {statuses.length > 0 && <select className={input} aria-label="Filter status" value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}><option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>}
            </div>
            {filtered.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">No records found.</p> :
              <div className="divide-y divide-border">{filtered.slice((current - 1) * 10, current * 10).map((r, i) => {
                const key = id(r);
                const slugKey = String(r.slug ?? key);
                return <div key={key || i} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0"><p className="break-words font-medium">{label(r.name ?? r.title ?? r.userId ?? r.email ?? r.transactionId ?? key)}</p>
                    <p className="break-words text-sm text-muted-foreground">{label(r.email ?? r.status ?? r.slug ?? r.amount)}</p></div>
                  <div className="flex flex-wrap gap-2">
                    {section === "sellers" && key && String(r.status).toLowerCase() === "pending" && <>
                      <button className={button} onClick={() => open({ label: "Approve", path: "/seller-applications/" + key + "/approve", method: "PATCH" })}>Approve</button>
                      <button className={button} onClick={() => open({ label: "Reject", path: "/seller-applications/" + key + "/reject", method: "PATCH", reason: true })}>Reject</button></>
                    }
                    {section === "categories" && slugKey && <>
                      <button className={button} onClick={() => open({ label: "Edit category", path: "/categories/" + encodeURIComponent(slugKey), method: "PUT", category: r })}>Edit</button>
                      <button className={button} onClick={() => open({ label: "Delete category", path: "/categories/" + encodeURIComponent(slugKey), method: "DELETE" })}>Delete</button></>
                    }
                    {section === "listings" && key && <button className={button} onClick={() => open({ label: "Toggle featured", path: "/listings/" + key + "/toggle-featured", method: "PATCH" })}>Toggle featured</button>}
                  </div>
                </div>;
              })}</div>}
            <div className="mt-4 flex items-center justify-between text-sm"><button className={button} disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button><span>{current} / {pageCount}</span><button className={button} disabled={current >= pageCount} onClick={() => setPage(current + 1)}>Next</button></div>
          </section>}
    {action && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form role="dialog" aria-modal="true" aria-label={action.label} onSubmit={submit} className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">{action.label}</h2>
        {(action.category || action.label === "Create category") ? <>
          <label className="grid gap-1 text-sm">Name<input required className={input} value={name} onChange={e => setName(e.target.value)} /></label>
          {!action.category && <label className="grid gap-1 text-sm">Slug<input required className={input} value={slug} onChange={e => setSlug(e.target.value)} /></label>}
          <label className="grid gap-1 text-sm">Image URL<input required className={input} value={image} onChange={e => setImage(e.target.value)} /></label>
        </> : action.reason ? <label className="grid gap-1 text-sm">Reason<textarea required minLength={5} className={input} value={reason} onChange={e => setReason(e.target.value)} /></label> : <p className="text-sm text-muted-foreground">Confirm this action?</p>}
        <div className="flex justify-end gap-2"><button type="button" className={button} disabled={busy} onClick={() => setAction(null)}>Cancel</button><button className={button} disabled={busy}>{busy ? "Working…" : "Confirm"}</button></div>
      </form></div>}
  </div>;
}
