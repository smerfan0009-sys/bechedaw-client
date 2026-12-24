export type Person = { _id: string; name?: string; email?: string; businessName?: string };
export type AdminOrder = {
  _id: string; buyerId: string; sellerId: string; listingId: string;
  amount: number; status: string; paymentStatus: string;
  createdAt?: string; updatedAt?: string; shippingAddress?: Record<string, unknown>;
  refundId?: string; refundRequestedAt?: string; refundCompletedAt?: string;
  buyer?: Person | null; seller?: Person | null;
  listing?: { _id: string; title?: string; description?: string; images?: string[]; price?: number } | null;
  payment?: { transactionId?: string; method?: string; status?: string; createdAt?: string } | null;
};
export const orderStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
export const paymentStatuses = ["unpaid", "pending", "paid", "failed", "refunded"];
export const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};
export const personName = (person?: Person | null, id?: string) => person?.name || person?.businessName || id || "—";
export function StatusBadge({ value }: { value?: string }) {
  const color = ["paid", "delivered", "confirmed"].includes(value || "") ? "bg-emerald-100 text-emerald-800" :
    ["failed", "cancelled"].includes(value || "") ? "bg-red-100 text-red-800" :
    ["refunded"].includes(value || "") ? "bg-purple-100 text-purple-800" : "bg-amber-100 text-amber-800";
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize " + color}>{value || "Unknown"}</span>;
}
