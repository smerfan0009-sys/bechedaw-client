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
        if (err instanceof Error && err.message.includes("403")) {
          toast.error("Insufficient permissions to access admin dashboard.");
        } else {
          toast.error(errMsg);
          setError(errMsg);
        }
      }
    }).finally(() => { if (active) setLoading(false); });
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
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold tracking-tight">{titles[section]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Admin dashboard</p></div>
        {section === "categories" && <button className={button} onClick={() => open({ label: "Create category", path: "/categories", method: "POST" })}>Create category</button>}
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">Admin {section} section</p>
      </div>
    </div>
  );
}