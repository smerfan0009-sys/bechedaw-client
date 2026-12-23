"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Eye, ImageIcon, MoreHorizontal, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type ListingStatus = "pending" | "approved" | "rejected";
type Listing = {
  _id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  description: string;
  price: number;
  condition: string;
  images: string[];
  location: string;
  status: ListingStatus;
  isFeatured: boolean;
  createdAt: string;
  rejectionReason?: string;
};
type ListingPage = { data: Listing[]; total: number; page: number; pages: number };
type Action = "approve" | "reject" | "feature" | "remove";
type DialogState = { kind: "details"; listing: Listing } | { kind: Action; listing: Listing };

const pageSize = 10;
const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const priceFormatter = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 });

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function ListingImage({ src, title, large = false }: { src?: string; title: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    // Listing images may come from different storage hosts.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={title} onError={() => setFailed(true)} className={large ? "h-36 w-full rounded-lg object-cover" : "h-12 w-12 shrink-0 rounded-lg object-cover"} />
  ) : (
    <div className={large ? "flex h-36 items-center justify-center rounded-lg bg-muted text-muted-foreground" : "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"}>
      <ImageIcon className="h-5 w-5" aria-label="No image available" />
    </div>
  );
}

function Status({ status }: { status: ListingStatus }) {
  return <Badge variant="outline" className={status === "approved" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : status === "pending" ? "border-amber-200 bg-amber-50 text-amber-700" : "border-red-200 bg-red-50 text-red-700"}>{status}</Badge>;
}

function ListingDialog({ state, busy, onClose, onConfirm }: { state: DialogState; busy: boolean; onClose: () => void; onConfirm: (reason: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => { dialog?.close(); };
  }, []);
  const listing = state.listing;
  const title = state.kind === "details" ? "Listing details" : state.kind === "approve" ? "Approve listing?" : state.kind === "reject" ? "Reject listing?" : state.kind === "feature" ? (listing.isFeatured ? "Unfeature listing?" : "Feature listing?") : "Remove listing?";
  return (
    <dialog ref={ref} onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }} className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border bg-background p-6 text-foreground shadow-xl backdrop:bg-black/40">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Button type="button" variant="ghost" size="icon" disabled={busy} onClick={onClose} aria-label="Close"><X className="h-4 w-4" /></Button>
      </div>
      {state.kind === "details" ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2">{(listing.images?.length ? listing.images : [undefined]).map((src, index) => <ListingImage key={src || index} src={src} title={listing.title} large />)}</div>
          <div><h3 className="font-semibold">{listing.title}</h3><p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{listing.description}</p></div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt>Price</dt><dd>{priceFormatter.format(listing.price)}</dd>
            <dt>Category ID</dt><dd className="break-all">{listing.categoryId}</dd>
            <dt>Condition</dt><dd>{listing.condition}</dd>
            <dt>Location</dt><dd>{listing.location}</dd>
            <dt>Seller ID</dt><dd className="break-all">{listing.sellerId}</dd>
            <dt>Status</dt><dd><Status status={listing.status} /></dd>
            <dt>Featured</dt><dd>{listing.isFeatured ? "Yes" : "No"}</dd>
            {listing.rejectionReason && <><dt>Rejection reason</dt><dd>{listing.rejectionReason}</dd></>}
          </dl>
        </div>
      ) : (
        <form className="mt-3 space-y-4" onSubmit={(event) => { event.preventDefault(); onConfirm(reason.trim()); }}>
          <p className="text-sm text-muted-foreground">Confirm this action for <strong className="text-foreground">{listing.title}</strong>.</p>
          {state.kind === "reject" && <label className="block space-y-2 text-sm font-medium">Rejection reason<textarea required value={reason} onChange={(event) => setReason(event.target.value)} className="min-h-20 w-full rounded-md border bg-background p-2 font-normal" /></label>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
            <Button type="submit" variant={state.kind === "remove" || state.kind === "reject" ? "destructive" : "default"} disabled={busy || (state.kind === "reject" && !reason.trim())}>{busy ? "Processing…" : "Confirm"}</Button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default function ListingManagement() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ListingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => { setQuery(search.trim()); setPage(1); }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: String(pageSize) });
    if (query) params.set("search", query);
    if (status) params.set("status", status);
    setLoading(true);
    setError("");
    apiRequest<ListingPage>("/listings/admin/all?" + params.toString())
      .then((data) => { if (active) setResult(data); })
      .catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : "Could not load listings."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, query, status, revision]);

  async function confirm(reason: string) {
    if (!dialog || dialog.kind === "details" || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    const { kind, listing } = dialog;
    const base = "/listings/" + encodeURIComponent(listing._id);
    try {
      if (kind === "approve" || kind === "reject") {
        await apiRequest(base + "/moderation", { method: "PATCH", body: JSON.stringify({ status: kind === "approve" ? "approved" : "rejected", ...(kind === "reject" ? { rejectionReason: reason } : {}) }) });
      } else if (kind === "feature") {
        await apiRequest(base + "/toggle-featured", { method: "PATCH", body: JSON.stringify({ isFeatured: listing.isFeatured }) });
      } else {
        await apiRequest(base, { method: "DELETE" });
      }
      toast.success("Listing updated successfully.");
      setDialog(null);
      refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function open(kind: DialogState["kind"], listing: Listing) {
    setMenu(null);
    setDialog({ kind, listing });
  }

  return (
    <section className="space-y-6 p-4 md:p-6">
      <div><h1 className="text-2xl font-semibold tracking-tight">Listing management</h1><p className="mt-1 text-sm text-muted-foreground">Review and manage marketplace listings.</p></div>
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
          <input aria-label="Search listing titles" placeholder="Search listing titles…" value={search} onChange={(event) => setSearch(event.target.value)} className="h-9 w-full rounded-md border bg-background px-3 text-sm sm:max-w-sm" />
          <select aria-label="Listing status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-9 rounded-md border bg-background px-3 text-sm">
            <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
          </select>
        </div>
        {error ? (
          <div role="alert" className="space-y-3 p-6 text-sm"><p>{error}</p><Button variant="outline" onClick={refresh}>Retry</Button></div>
        ) : loading ? (
          <div role="status" aria-label="Loading listings" className="space-y-3 p-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="h-12 animate-pulse rounded-lg bg-muted" />)}</div>
        ) : !result?.data.length ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No listings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b bg-muted/40 text-muted-foreground"><tr>{["Listing", "Seller / category", "Price", "Condition", "Status", "Featured", "Created", "Actions"].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
              <tbody>{result.data.map((listing) => (
                <tr key={listing._id} className="border-b last:border-0">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><ListingImage key={listing.images?.[0] || listing._id} src={listing.images?.[0]} title={listing.title} /><span className="font-medium">{listing.title}</span></div></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground"><div>Seller: {listing.sellerId}</div><div>Category: {listing.categoryId}</div></td>
                  <td className="whitespace-nowrap px-4 py-3">{priceFormatter.format(listing.price)}</td>
                  <td className="px-4 py-3 capitalize">{listing.condition}</td>
                  <td className="px-4 py-3"><Status status={listing.status} /></td>
                  <td className="px-4 py-3">{listing.isFeatured ? "Yes" : "No"}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(listing.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="relative">
                      <Button size="icon" variant="ghost" aria-label={"Actions for " + listing.title} aria-expanded={menu === listing._id} onClick={() => setMenu(menu === listing._id ? null : listing._id)}><MoreHorizontal className="h-4 w-4" /></Button>
                      {menu === listing._id && <div className="absolute right-0 z-10 min-w-36 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md">
                        <button className="flex w-full items-center gap-2 rounded px-2 py-2 text-left hover:bg-muted" onClick={() => open("details", listing)}><Eye className="h-4 w-4" />Details</button>
                        {listing.status === "pending" && <><button className="flex w-full items-center gap-2 rounded px-2 py-2 text-left hover:bg-muted" onClick={() => open("approve", listing)}><Check className="h-4 w-4" />Approve</button><button className="flex w-full items-center gap-2 rounded px-2 py-2 text-left hover:bg-muted" onClick={() => open("reject", listing)}><X className="h-4 w-4" />Reject</button></>}
                        <button className="flex w-full items-center gap-2 rounded px-2 py-2 text-left hover:bg-muted" onClick={() => open("feature", listing)}><Star className="h-4 w-4" />{listing.isFeatured ? "Unfeature" : "Feature"}</button>
                        <button className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-destructive hover:bg-muted" onClick={() => open("remove", listing)}><Trash2 className="h-4 w-4" />Remove</button>
                      </div>}
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {!loading && !error && result && <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4 text-sm text-muted-foreground">
          <span>{result.total} listings · Page {page} of {Math.max(1, result.pages)}</span>
          <div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={page >= result.pages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>
        </div>}
      </div>
      {dialog && <ListingDialog key={dialog.kind + dialog.listing._id} state={dialog} busy={busy} onClose={() => { if (!busy) setDialog(null); }} onConfirm={confirm} />}
    </section>
  );
}

