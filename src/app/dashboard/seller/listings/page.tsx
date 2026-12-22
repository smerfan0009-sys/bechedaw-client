"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Package, Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

type Listing = {
  _id: string;
  title: string;
  description: string;
  price: number;
  categoryId: string;
  condition: "new" | "used" | "refurbished";
  status: "approved" | "pending" | "rejected";
  images: string[];
  location: string;
  createdAt: string;
};
type Result = { data: Listing[]; total: number; page: number; pages: number };
type EditFields = Pick<Listing, "title" | "description" | "price" | "condition" | "location">;
const button = "inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50";
const field = "rounded-lg border border-border bg-background px-3 py-2 text-sm";
const labels = { approved: "Active", pending: "Pending", rejected: "Rejected" };
const badge = {
  approved: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

export default function Page() {
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("created_at_desc");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [fields, setFields] = useState<EditFields | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: String(page), limit: "10", sortBy: sort });
    if (status) query.set("status", status);
    apiRequest<Result>("/listings/me?" + query.toString(), { signal: controller.signal })
      .then(setResult)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load listings.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, status, sort, version]);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{ _id: string; name: string }[]>("/categories", { signal: controller.signal })
      .then((items) => {
        if (Array.isArray(items)) setCategories(Object.fromEntries(items.map((item) => [item._id, item.name])));
      }).catch(() => { });
    return () => controller.abort();
  }, []);

  function refresh() {
    setLoading(true);
    setError("");
    setVersion((v) => v + 1);
  }
  function startEdit(item: Listing) {
    setEditing(item);
    setFields({ title: item.title, description: item.description, price: item.price, condition: item.condition, location: item.location });
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !fields) return;
    setBusy(true);
    try {
      await apiRequest("/listings/" + editing._id, { method: "PUT", body: JSON.stringify(fields) });
      setEditing(null);
      toast.success("Listing updated.");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update listing.");
    } finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiRequest("/listings/" + deleting._id, { method: "DELETE" });
      setDeleting(null);
      if (result?.data.length === 1 && page > 1) setPage(page - 1);
      toast.success("Listing deleted.");
      refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to delete listing.");
    } finally { setBusy(false); }
  }

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your products and track their status.</p>
        </div>
        <Link href="/dashboard/seller/listings/create" className={button + " bg-primary text-primary-foreground hover:bg-primary/90"}><Plus size={16} /> Create Listing</Link>
      </div>
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap gap-3">
          <select aria-label="Filter by status" className={field} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); refresh(); }}>
            <option value="">All statuses</option>
            <option value="approved">Active</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option disabled>Sold (unavailable)</option>
          </select>
          <select aria-label="Sort listings" className={field} value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); refresh(); }}>
            <option value="created_at_desc">Newest first</option>
            <option value="price_asc">Price low to high</option>
            <option value="price_desc">Price high to low</option>
          </select>
        </div>
        {loading ? (
          <div aria-label="Loading listings" className="space-y-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}
          </div>
        ) : error ? (
          <div role="alert" className="space-y-3 py-8 text-center"><p className="text-sm text-destructive">{error}</p><button className={button} onClick={refresh}>Try again</button></div>
        ) : !result?.data.length ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Package className="text-muted-foreground" size={32} />
            <h2 className="font-semibold">No listings found</h2>
            <p className="text-sm text-muted-foreground">{status ? "Try another status filter." : "Create your first listing to start selling."}</p>
            <Link className={button} href="/dashboard/seller/listings/create"><Plus size={16} /> Create Listing</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {result.data.map((item) => (
              <article key={item._id} className="flex flex-col gap-4 rounded-xl border border-border p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 gap-3">
                  <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                    {item.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.images[0]} alt="" className="size-full object-cover" />
                    ) : <Package size={24} className="text-muted-foreground" />}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h2 className="break-words font-semibold">{item.title}</h2>
                    <p className="text-sm font-medium">{item.price.toLocaleString()}</p>
                    <p className="break-words text-xs text-muted-foreground">{categories[item.categoryId] || item.categoryId} · {item.condition}</p>
                    <p className="text-xs text-muted-foreground">Created {new Date(item.createdAt).toLocaleDateString()} · Views unavailable</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={"rounded-full px-2.5 py-1 text-xs font-medium " + badge[item.status]}>{labels[item.status]}</span>
                  <button className={button} onClick={() => startEdit(item)}><Pencil size={14} /> Edit</button>
                  <button className={button} onClick={() => setDeleting(item)}><Trash2 size={14} /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && result && result.pages > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">Page {page} of {result.pages} · {result.total} listings</span>
            <div className="flex gap-2">
              <button className={button} disabled={page <= 1} onClick={() => { setPage(page - 1); refresh(); }}><ChevronLeft size={16} /> Previous</button>
              <button className={button} disabled={page >= result.pages} onClick={() => { setPage(page + 1); refresh(); }}>Next <ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </section>
      <Dialog open={!!deleting} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete listing?</DialogTitle><DialogDescription>Delete {deleting?.title}? Historical orders are retained.</DialogDescription></DialogHeader>
          <DialogFooter>
            <button className={button} disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
            <button className={button + " bg-destructive text-white"} disabled={busy} onClick={remove}>{busy ? "Deleting..." : "Delete listing"}</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!editing} onOpenChange={(open) => { if (!open && !busy) setEditing(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit listing</DialogTitle><DialogDescription>Update your listing details.</DialogDescription></DialogHeader>
          {fields && <form className="grid gap-3" onSubmit={save}>
            <label className="grid gap-1 text-sm">Title<input required className={field} value={fields.title} onChange={(e) => setFields({ ...fields, title: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">Description<textarea required className={field} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">Price<input required type="number" min="0" step="any" className={field} value={fields.price} onChange={(e) => setFields({ ...fields, price: Number(e.target.value) })} /></label>
            <label className="grid gap-1 text-sm">Condition<select className={field} value={fields.condition} onChange={(e) => setFields({ ...fields, condition: e.target.value as Listing["condition"] })}><option value="new">New</option><option value="used">Used</option><option value="refurbished">Refurbished</option></select></label>
            <label className="grid gap-1 text-sm">Location<input required className={field} value={fields.location} onChange={(e) => setFields({ ...fields, location: e.target.value })} /></label>
            <DialogFooter><button type="button" className={button} disabled={busy} onClick={() => setEditing(null)}>Cancel</button><button className={button + " bg-primary text-primary-foreground"} disabled={busy}>{busy ? "Saving..." : "Save changes"}</button></DialogFooter>
          </form>}
        </DialogContent>
      </Dialog>
    </main>
  );
}
