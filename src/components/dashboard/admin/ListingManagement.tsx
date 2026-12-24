"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Eye, ImageIcon, Search, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type ListingStatus = "pending" | "approved" | "rejected" | "active" | "sold";
type Listing = {
  _id: string;
  title: string;
  price: number;
  condition: string;
  images: string[];
  location: string;
  status: ListingStatus;
  isFeatured: boolean;
  createdAt: string;
  seller?: { _id: string; name?: string; email?: string } | null;
  category?: { _id: string; name?: string } | null;
};
type ListingPage = { data: Listing[]; total: number; page: number; pages: number };
type Action = "approve" | "reject" | "feature" | "remove";
type DialogState = { kind: Action; listing: Listing };
type OnAction = (kind: Action, listing: Listing) => void;

const pageSize = 10;
const tabs = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];
const statusStyles: Record<ListingStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
  sold: "border-slate-200 bg-slate-100 text-slate-700",
};
const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const priceFormatter = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 });
const detailsHref = (id: string) => `/listings/${encodeURIComponent(id)}`;

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function ListingImage({ src, title }: { src?: string; title: string }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    // Listing images may come from different storage hosts.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" onError={() => setFailed(true)} className="size-14 shrink-0 rounded-lg border object-cover" />
  ) : (
    <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
      <ImageIcon className="size-5" aria-label={"No image for " + title} />
    </div>
  );
}

function Status({ status }: { status: ListingStatus }) {
  return <Badge variant="outline" className={"capitalize " + (statusStyles[status] ?? "")}>{status}</Badge>;
}

function Title({ listing }: { listing: Listing }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingImage key={listing.images?.[0] || listing._id} src={listing.images?.[0]} title={listing.title} />
      <div className="min-w-0">
        <Link href={detailsHref(listing._id)} className="line-clamp-2 font-medium hover:underline">{listing.title}</Link>
        <p className="mt-0.5 text-xs capitalize text-muted-foreground">
          {listing.condition}{listing.location ? ", " + listing.location : ""}
        </p>
      </div>
    </div>
  );
}

function SellerCategory({ listing }: { listing: Listing }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-medium">{listing.seller?.name || "Unknown seller"}</p>
      {listing.seller?.email && <p className="truncate text-xs text-muted-foreground">{listing.seller.email}</p>}
      <p className="mt-0.5 text-xs text-muted-foreground">{listing.category?.name || "Unknown category"}</p>
    </div>
  );
}

function Actions({ listing, onAction }: { listing: Listing; onAction: OnAction }) {
  const canFeature = listing.isFeatured || listing.status === "approved" || listing.status === "active";
  const featureLabel = listing.isFeatured ? "Unfeature" : canFeature ? "Feature" : "Only approved listings can be featured";
  return (
    <div className="flex items-center justify-end gap-1">
      {listing.status === "pending" && (
        <>
          <Button size="icon" variant="ghost" className="text-emerald-700" title="Approve" aria-label={"Approve " + listing.title} onClick={() => onAction("approve", listing)}><Check className="size-4" /></Button>
          <Button size="icon" variant="ghost" className="text-red-700" title="Reject" aria-label={"Reject " + listing.title} onClick={() => onAction("reject", listing)}><X className="size-4" /></Button>
        </>
      )}
      <Link href={detailsHref(listing._id)} title="Details" aria-label={"View details of " + listing.title} className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Eye className="size-4" />
      </Link>
      <Button size="icon" variant="ghost" title={featureLabel} aria-label={featureLabel + ": " + listing.title} aria-pressed={listing.isFeatured} disabled={!canFeature} onClick={() => onAction("feature", listing)}>
        <Star className={"size-4 " + (listing.isFeatured ? "fill-amber-400 text-amber-500" : "")} />
      </Button>
      <Button size="icon" variant="ghost" className="text-destructive" title="Remove" aria-label={"Remove " + listing.title} onClick={() => onAction("remove", listing)}><Trash2 className="size-4" /></Button>
    </div>
  );
}

function ConfirmDialog({ state, busy, onClose, onConfirm }: { state: DialogState; busy: boolean; onClose: () => void; onConfirm: (reason: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const { kind, listing } = state;
  const verb = kind === "approve" ? "Approve" : kind === "reject" ? "Reject" : kind === "remove" ? "Remove" : listing.isFeatured ? "Unfeature" : "Feature";
  const danger = kind === "reject" || kind === "remove";

  return (
    <dialog ref={ref} onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-background p-6 text-foreground shadow-xl backdrop:bg-black/40">
      <h2 className="text-lg font-semibold">{verb} listing?</h2>
      <form className="mt-2 space-y-4" onSubmit={(event) => { event.preventDefault(); onConfirm(reason.trim()); }}>
        <p className="text-sm text-muted-foreground"><strong className="text-foreground">{listing.title}</strong></p>
        {kind === "reject" && (
          <label className="block space-y-2 text-sm font-medium">
            Rejection reason
            <textarea required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Tell the seller what to fix" className="min-h-24 w-full rounded-md border bg-background p-2 font-normal" />
          </label>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" variant={danger ? "destructive" : "default"} disabled={busy || (kind === "reject" && !reason.trim())}>{busy ? "Processing…" : verb}</Button>
        </div>
      </form>
    </dialog>
  );
}

export default function ListingManagement() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [response, setResponse] = useState<{ key: string; data?: ListingPage; error?: string } | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const params = new URLSearchParams({ page: String(page), limit: String(pageSize) });
  if (query) params.set("search", query);
  if (status) params.set("status", status);
  const url = "/listings/admin/all?" + params.toString();
  const requestKey = url + "#" + revision;

  // Loading and error are derived, so the effect never sets state synchronously.
  const loading = response?.key !== requestKey;
  const error = loading ? "" : response?.error;
  const result = response?.data;

  useEffect(() => {
    const timer = window.setTimeout(() => { setQuery(search.trim()); setPage(1); }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    apiRequest<ListingPage>(url)
      .then((data) => {
        if (!active) return;
        setResponse({ key: requestKey, data });
        // The last item on this page was removed: go back one page.
        if (!data.data.length && page > 1) setPage(page - 1);
      })
      .catch((err: unknown) => {
        if (active) setResponse({ key: requestKey, error: err instanceof Error ? err.message : "Could not load listings." });
      });
    return () => { active = false; };
  }, [url, requestKey, page]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const openDialog: OnAction = (kind, listing) => setDialog({ kind, listing });

  async function confirm(reason: string) {
    if (!dialog || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    const { kind, listing } = dialog;
    const base = "/listings/" + encodeURIComponent(listing._id);
    try {
      let message = "Listing removed.";
      if (kind === "approve" || kind === "reject") {
        await apiRequest(base + "/moderation", { method: "PATCH", body: JSON.stringify({ status: kind === "approve" ? "approved" : "rejected", ...(kind === "reject" ? { rejectionReason: reason } : {}) }) });
        message = kind === "approve" ? "Listing approved." : "Listing rejected.";
      } else if (kind === "feature") {
        await apiRequest(base + "/toggle-featured", { method: "PATCH", body: JSON.stringify({ isFeatured: listing.isFeatured }) });
        message = listing.isFeatured ? "Listing unfeatured." : "Listing featured.";
      } else {
        await apiRequest(base, { method: "DELETE" });
      }
      toast.success(message);
      setDialog(null);
      refresh();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Listing management</h1>
        <p className="mt-1 text-sm text-muted-foreground">Review and manage marketplace listings.</p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by status" className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
            {tabs.map((tab) => (
              <button key={tab.value} type="button" aria-pressed={status === tab.value} onClick={() => { setStatus(tab.value); setPage(1); }} className={"rounded-md px-3 py-1.5 text-sm font-medium " + (status === tab.value ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <input type="search" aria-label="Search listing titles" placeholder="Search listing titles" value={search} onChange={(event) => setSearch(event.target.value)} className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-sm" />
          </div>
        </div>

        {error ? (
          <div role="alert" className="space-y-3 p-6 text-sm"><p>{error}</p><Button variant="outline" onClick={refresh}>Retry</Button></div>
        ) : !result ? (
          <div role="status" aria-label="Loading listings" className="space-y-3 p-4">
            {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-16 animate-pulse rounded-lg bg-muted" />)}
          </div>
        ) : !result.data.length ? (
          <div className="p-10 text-center text-sm text-muted-foreground">No listings match. Try another status or search.</div>
        ) : (
          <div aria-busy={loading} className={loading ? "pointer-events-none opacity-60" : ""}>
            {/* Mobile cards */}
            <ul className="divide-y md:hidden">
              {result.data.map((listing) => (
                <li key={listing._id} className="space-y-3 p-4 text-sm">
                  <Title listing={listing} />
                  <SellerCategory listing={listing} />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{priceFormatter.format(listing.price)}</span>
                    <Status status={listing.status} />
                  </div>
                  <Actions listing={listing} onAction={openDialog} />
                </li>
              ))}
            </ul>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b bg-muted/40 text-muted-foreground">
                  <tr>
                    {["Listing", "Seller and category", "Price", "Status", "Created"].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((listing) => (
                    <tr key={listing._id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="max-w-72 px-4 py-3"><Title listing={listing} /></td>
                      <td className="max-w-56 px-4 py-3"><SellerCategory listing={listing} /></td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold tabular-nums">{priceFormatter.format(listing.price)}</td>
                      <td className="px-4 py-3"><Status status={listing.status} /></td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatDate(listing.createdAt)}</td>
                      <td className="px-4 py-3"><Actions listing={listing} onAction={openDialog} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {result && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4 text-sm text-muted-foreground">
            <span>{result.total} listings, page {page} of {Math.max(1, result.pages)}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={loading || page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={loading || page >= result.pages} onClick={() => setPage((value) => value + 1)}>Next</Button>
            </div>
          </div>
        )}
      </div>

      {dialog && <ConfirmDialog key={dialog.kind + dialog.listing._id} state={dialog} busy={busy} onClose={() => { if (!busy) setDialog(null); }} onConfirm={confirm} />}
    </section>
  );
}
