"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Package, RefreshCw, X } from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type Status = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
type Order = {
  _id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  status: Status;
  paymentStatus: string;
  createdAt: string;
  shippingAddress?: Record<string, unknown>;
  listing?: { title?: string } | null;
  buyer?: { name?: string } | null;
  seller?: { name?: string } | null;
};
type Page = { orders: Order[]; total: number };
type Action = "details" | "confirm" | "ship" | "deliver" | "review";
type Modal = { order: Order; action: Action };

const statuses: Status[] = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
const badge: Record<Status, string> = {
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
  confirmed: "border-blue-500/20 bg-blue-500/10 text-blue-600",
  shipped: "border-violet-500/20 bg-violet-500/10 text-violet-600",
  delivered: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  cancelled: "border-red-500/20 bg-red-500/10 text-red-600",
  refunded: "border-border bg-muted text-muted-foreground",
};
const button = "inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50";
const primary = "inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50";
const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const date = (s: string) => new Date(s).toLocaleDateString();
const money = (n: number) => "৳" + n.toLocaleString("en-BD");
const errorMessage = (e: unknown) => e instanceof Error ? e.message : "Something went wrong";

export default function SellerOrders({ mode }: { mode: "sales" | "purchases" }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [revision, setRevision] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<Modal | null>(null);
  const [busy, setBusy] = useState(false);
  const [reviewState, setReviewState] = useState<"loading" | "exists" | "ready" | "error">("loading");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const query = new URLSearchParams({ page: String(page), limit: "10" });
        if (status !== "all") query.set("status", status);
        const result = await apiRequest<Page>("/orders/" + (mode === "sales" ? "seller" : "me") + "?" + query);
        const details = await Promise.all(result.orders.map(async order => {
          try { return await apiRequest<Order>("/orders/" + order._id); }
          catch { return order; }
        }));
        if (active) { setOrders(details); setTotal(result.total); }
      } catch (e) {
        if (active) setError(errorMessage(e));
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [mode, page, status, revision]);

  useEffect(() => {
    if (!modal || modal.action !== "review") return;
    let active = true;
    async function loadReview(id: string) {
      try {
        const review = await apiRequest<unknown>("/reviews/order/" + id);
        if (active) setReviewState(review ? "exists" : "ready");
      } catch (error) {
        if (active) setReviewState(error instanceof ApiError && error.code === "REVIEW_NOT_FOUND" ? "ready" : "error");
      }
    }
    void loadReview(modal.order._id);
    return () => { active = false; };
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape" && !busy) setModal(null); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, busy]);

  function open(order: Order, action: Action) {
    setReviewState("loading"); setRating(5); setComment(""); setModal({ order, action });
  }

  async function submit() {
    if (!modal || modal.action === "details") return;
    const { action, order } = modal;
    if (action === "review" && (reviewState !== "ready" || comment.trim().length < 5)) return;
    setBusy(true);
    try {
      if (action === "review") {
        await apiRequest("/reviews", { method: "POST", body: JSON.stringify({ orderId: order._id, rating, comment: comment.trim() }) });
        toast.success("Review submitted");
      } else {
        await apiRequest("/orders/" + order._id + "/" + action, { method: "PATCH" });
        toast.success("Order updated");
      }
      setModal(null);
      setRevision(v => v + 1);
    } catch (e) { toast.error(errorMessage(e)); }
    finally { setBusy(false); }
  }

  const pages = Math.max(1, Math.ceil(total / 10));
  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{mode === "sales" ? "My Sales" : "My Purchases"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{mode === "sales" ? "Manage orders for your listings." : "Track your purchases and review delivered orders."}</p>
      </div>
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Orders</h2>
          <select aria-label="Filter by order status" className={button + " bg-background"} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">All statuses</option>
            {statuses.map(s => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
        {loading ? <div aria-label="Loading orders" className="space-y-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}</div>
          : error ? <div role="alert" className="space-y-3 py-8 text-center"><p>{error}</p><button className={button} onClick={() => setRevision(v => v + 1)}><RefreshCw size={16} /> Retry</button></div>
            : !orders.length ? <div className="py-12 text-center"><Package className="mx-auto mb-3 text-muted-foreground" /><p className="font-medium">No orders found</p><p className="mt-1 text-sm text-muted-foreground">Orders matching this view will appear here.</p>{mode === "purchases" && <Link href="/listings" className={button + " mt-4"}>Browse listings</Link>}</div>
              : <div className="space-y-3">
                {orders.map(order => <article key={order._id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-medium">{order.listing?.title || "Listing " + order.listingId}</h3>
                      <p className="break-all text-xs text-muted-foreground">Order {order._id}</p>
                    </div>
                    <span className={"rounded-full border px-2.5 py-1 text-xs font-medium " + badge[order.status]}>{label(order.status)}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
                    <div><p className="text-xs text-muted-foreground">{mode === "sales" ? "Buyer" : "Seller"}</p><p>{(mode === "sales" ? order.buyer?.name : order.seller?.name) || "Unavailable"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Amount</p><p>{money(order.amount)}</p></div>
                    <div><p className="text-xs text-muted-foreground">Payment</p><p>{label(order.paymentStatus)}</p></div>
                    <div><p className="text-xs text-muted-foreground">Date</p><p>{date(order.createdAt)}</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={
                        mode === "sales"
                          ? `/dashboard/seller/sales/${encodeURIComponent(order._id)}`
                          : `/dashboard/seller/purchases/${encodeURIComponent(order._id)}`
                      }
                      className={button}
                    >
                      Details
                    </Link>                    {mode === "sales" && order.status === "pending" && order.paymentStatus === "paid" && <button className={button} onClick={() => open(order, "confirm")}>Confirm order</button>}
                    {mode === "sales" && order.status === "confirmed" && order.paymentStatus === "paid" && <button className={button} onClick={() => open(order, "ship")}>Mark shipped</button>}
                    {mode === "purchases" && order.status === "shipped" && order.paymentStatus === "paid" && <button className={button} onClick={() => open(order, "deliver")}>Mark delivered</button>}
                    {mode === "purchases" && order.status === "delivered" && <button className={button} onClick={() => open(order, "review")}>Review</button>}
                  </div>
                </article>)}
              </div>}
        {!loading && !error && total > 0 && <div className="mt-5 flex items-center justify-between gap-2">
          <button className={button} disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16} /> Previous</button>
          <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
          <button className={button} disabled={page >= pages} onClick={() => setPage(p => p + 1)}>Next <ChevronRight size={16} /></button>
        </div>}
      </section>
      {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={e => { if (e.target === e.currentTarget && !busy) setModal(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="order-dialog-title" className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <h2 id="order-dialog-title" className="text-lg font-semibold">{{ details: "Order details", confirm: "Confirm order", ship: "Mark as shipped", deliver: "Confirm delivery", review: "Review purchase" }[modal.action]}</h2>
            <button aria-label="Close dialog" className={button} disabled={busy} onClick={() => setModal(null)}><X size={16} /></button>
          </div>
          {modal.action === "details" ? <div className="space-y-2 text-sm">
            <p className="break-all text-muted-foreground">{modal.order._id}</p>
            <p>Product · {modal.order.listing?.title || modal.order.listingId}</p>
            <p>{mode === "sales" ? "Buyer" : "Seller"} · {(mode === "sales" ? modal.order.buyer?.name : modal.order.seller?.name) || "Unavailable"}</p>
            <p>Amount · {money(modal.order.amount)}</p>
            <p>Status · {label(modal.order.status)}</p>
            <p>Payment · {label(modal.order.paymentStatus)}</p>
            <p>Date · {date(modal.order.createdAt)}</p>
          </div> : modal.action === "review" ? (
            reviewState === "loading" ? <p>Checking review…</p>
              : reviewState === "exists" ? <p>You have already reviewed this order.</p>
                : reviewState === "error" ? <p role="alert">Could not check this review. Close and try again.</p>
                  : <div className="space-y-3">
                    <label className="block text-sm">Rating<select className={button + " mt-1 block w-full bg-background"} value={rating} onChange={e => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></label>
                    <label className="block text-sm">Comment<textarea className="mt-1 w-full rounded-lg border border-border bg-background p-2" value={comment} minLength={5} maxLength={1000} onChange={e => setComment(e.target.value)} /></label>
                  </div>
          ) : <p className="text-sm text-muted-foreground">Confirm this order status change?</p>}
          {modal.action !== "details" && (modal.action !== "review" || reviewState === "ready") && <div className="flex justify-end gap-2">
            <button className={button} disabled={busy} onClick={() => setModal(null)}>Cancel</button>
            <button className={primary} disabled={busy || (modal.action === "review" && comment.trim().length < 5)} onClick={() => void submit()}>{busy ? "Saving…" : "Confirm"}</button>
          </div>}
        </section>
      </div>}
    </main>
  );
}
