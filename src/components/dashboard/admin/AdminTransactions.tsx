"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/toast";

type Payment = {
  _id: string;
  transactionId?: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  method?: string;
  status: string;
  createdAt?: string;
};

const statusStyles: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  refunded: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function AdminTransactions() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<{ payments: Payment[]; total: number }>("/payments/admin/all")
      .then(result => { if (active) setPayments(result.payments); })
      .catch((err: unknown) => { if (active) setError(getApiErrorMessage(err, "Could not load transactions.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  return <main className="space-y-6 p-4 md:p-6">
    <header>
      <h1 className="text-2xl font-semibold">Transactions</h1>
      <p className="text-sm text-muted-foreground">Monitor payment records and their order references.</p>
    </header>
    {loading ? <div role="status" aria-label="Loading transactions" className="space-y-3 rounded-xl border p-4">
      {[0, 1, 2, 3].map(i => <div key={i} className="h-12 animate-pulse rounded bg-muted" />)}
    </div> : error ? <div role="alert" className="rounded-xl border p-4 text-sm">
      <p>{error}</p>
      <button className="mt-3 rounded-md border px-3 py-2" onClick={() => { setError(""); setLoading(true); setAttempt(n => n + 1); }}>Try again</button>
    </div> : payments.length === 0 ? <p className="rounded-xl border p-6 text-sm text-muted-foreground">No transactions found.</p> :
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground"><tr>
            {["Transaction ID", "Order ID", "Buyer", "Seller", "Amount", "Method", "Status", "Date"].map(label => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{label}</th>)}
          </tr></thead>
          <tbody>{payments.map(payment => <tr key={payment._id} className="border-b last:border-0">
            <td className="px-4 py-3 font-medium">{payment.transactionId || payment._id}</td>
            <td className="px-4 py-3">{payment.orderId}</td>
            <td className="px-4 py-3">{payment.buyerId}</td>
            <td className="px-4 py-3">{payment.sellerId}</td>
            <td className="whitespace-nowrap px-4 py-3">{new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(payment.amount)}</td>
            <td className="px-4 py-3">{payment.method || "—"}</td>
            <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[payment.status] || "bg-muted text-muted-foreground"}`}>{payment.status}</span></td>
            <td className="whitespace-nowrap px-4 py-3">{formatDate(payment.createdAt)}</td>
          </tr>)}</tbody>
        </table>
      </div>}
  </main>;
}
