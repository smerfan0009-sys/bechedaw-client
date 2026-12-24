"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { type AdminOrder, formatDate, personName, StatusBadge } from "./admin-order-types";

export default function AdminOrderDetails({ id }: { id: string }) {
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const load = useCallback(async () => {
    try {
      const result = await apiRequest<AdminOrder>("/orders/" + encodeURIComponent(id));
      setOrder(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load order.");
    } finally { setLoading(false); }
  }, [id]);
  useEffect(() => {
    let live = true;
    apiRequest<AdminOrder>("/orders/" + encodeURIComponent(id))
      .then(result => { if (live) setOrder(result); })
      .catch(e => { if (live) setError(e instanceof Error ? e.message : "Unable to load order."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [id]);
  async function refund() {
    if (busy.current || submitted) return;
    busy.current = true;
    setProcessing(true);
    try {
      await apiRequest("/admin/orders/" + encodeURIComponent(id) + "/refund", { method: "POST" });
      setSubmitted(true);
      dialog.current?.close();
      toast.success("Refund request accepted. Payment confirmation may still be pending.");
      await load();
    } catch (e) {
      toast.error((e instanceof Error ? e.message : "Refund request failed.") + " Refresh the order before submitting again if the outcome is unclear.");
    } finally { busy.current = false; setProcessing(false); }
  }
  const canRequest = order && !submitted && !order.refundId && order.status !== "delivered" &&
    !!order.payment && ["paid", "pending"].includes(order.payment.status || "");
  return <main className="space-y-6 p-4 md:p-8">
    <Link className="text-sm text-primary underline" href="/dashboard/admin/orders">Back to orders</Link>
    <h1 className="text-2xl font-semibold">Order details</h1>
    {loading ? <div className="h-48 animate-pulse rounded-lg bg-muted" aria-label="Loading order" /> :
      error ? <div role="alert" className="rounded-lg border p-4">{error} <button className="underline" onClick={() => { setLoading(true); setError(""); void load(); }}>Retry</button></div> :
      order && <>
        <section className="rounded-lg border p-5 space-y-3">
          <h2 className="font-semibold break-all">{order._id}</h2>
          <div className="flex flex-wrap gap-2"><StatusBadge value={order.status} /><StatusBadge value={order.paymentStatus} /></div>
          <p>Amount: {order.amount}</p><p>Created: {formatDate(order.createdAt)}</p><p>Updated: {formatDate(order.updatedAt)}</p>
        </section>
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-lg border p-5 space-y-2"><h2 className="font-semibold">Listing</h2><p>{order.listing?.title || order.listingId}</p><p>{order.listing?.description}</p></section>
          <section className="rounded-lg border p-5 space-y-2"><h2 className="font-semibold">People</h2><p>Buyer: {personName(order.buyer, order.buyerId)}</p><p>{order.buyer?.email}</p><p>Seller: {personName(order.seller, order.sellerId)}</p><p>{order.seller?.email}</p></section>
          <section className="rounded-lg border p-5 space-y-2"><h2 className="font-semibold">Shipping address</h2>{order.shippingAddress && Object.keys(order.shippingAddress).length ? Object.entries(order.shippingAddress).map(([key, value]) => <p key={key}>{key}: {typeof value === "object" ? JSON.stringify(value) : String(value ?? "—")}</p>) : <p>Unavailable</p>}</section>
          <section className="rounded-lg border p-5 space-y-2"><h2 className="font-semibold">Payment</h2><p>Method: {order.payment?.method || "—"}</p><p>Transaction: {order.payment?.transactionId || "—"}</p><p>Status: {order.payment?.status || "—"}</p></section>
        </div>
        <section className="rounded-lg border p-5 space-y-3"><h2 className="font-semibold">Refund</h2>
          {order.refundRequestedAt && <p>Requested: {formatDate(order.refundRequestedAt)}</p>}
          {order.refundCompletedAt && <p>Completed: {formatDate(order.refundCompletedAt)}</p>}
          {canRequest ? <button className="rounded-md bg-destructive px-4 py-2 text-white" onClick={() => dialog.current?.showModal()}>Request refund</button> : <p className="text-sm text-muted-foreground">{submitted || order.refundId ? "Refund already requested." : "Refund is unavailable for this order."}</p>}
        </section>
      </>}
    <dialog ref={dialog} className="m-auto max-w-md rounded-lg border bg-background p-6 text-foreground backdrop:bg-black/50" onCancel={e => { if (busy.current) e.preventDefault(); }}>
      <h2 className="text-lg font-semibold">Confirm refund request</h2>
      <p className="my-3">Submit a refund request for this order? The payment provider may still need to confirm it.</p>
      <div className="flex justify-end gap-3"><button disabled={processing} onClick={() => dialog.current?.close()}>Cancel</button><button disabled={processing} className="rounded-md bg-destructive px-4 py-2 text-white" onClick={() => void refund()}>{processing ? "Processing…" : "Confirm refund"}</button></div>
    </dialog>
  </main>;
}
