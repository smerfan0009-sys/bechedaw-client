"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, Search, X } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

type ApplicationStatus = "pending" | "approved" | "rejected";
type SellerApplication = {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription?: string;
  status: ApplicationStatus;
  createdAt: string;
  applicant?: {
    name?: string;
    email?: string;
    role?: string;
    sellerStatus?: string;
    isBanned?: boolean;
  };
};

const labels: Record<ApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    pending: "bg-amber-50 text-amber-800",
    approved: "bg-emerald-50 text-emerald-800",
    rejected: "bg-red-50 text-red-800",
  };
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-medium " + styles[status]}>{labels[status]}</span>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function SellerManagement({ id }: { id?: string }) {
  const [status, setStatus] = useState<"all" | ApplicationStatus>("all");
  const [search, setSearch] = useState("");
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [action, setAction] = useState<{ application: SellerApplication; kind: "approve" | "reject" } | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let current = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const query = !id && status !== "all" ? "?status=" + status : "";
        const result = await apiRequest<SellerApplication[]>("/seller-applications" + query);
        if (!current) return;
        if (!Array.isArray(result)) throw new Error("Unexpected seller application response.");
        setApplications(result);
      } catch (err) {
        if (current) setError(errorMessage(err));
      } finally {
        if (current) setLoading(false);
      }
    }
    void load();
    return () => { current = false; };
  }, [id, status, revision]);

  useEffect(() => {
    if (action && !dialog.current?.open) dialog.current?.showModal();
    if (!action && dialog.current?.open) dialog.current.close();
  }, [action]);

  function openAction(application: SellerApplication, kind: "approve" | "reject") {
    setReason("");
    setAction({ application, kind });
  }

  async function submitAction() {
    if (!action || submitting.current) return;
    if (action.kind === "reject" && reason.trim() && reason.trim().length < 5) return;
    submitting.current = true;
    setBusy(true);
    try {
      await apiRequest("/seller-applications/" + action.application._id + "/" + action.kind, {
        method: "PATCH",
        body: JSON.stringify(action.kind === "reject" && reason.trim() ? { reason: reason.trim() } : {}),
      });
      toast.success(action.kind === "approve" ? "Application approved." : "Application rejected.");
      setAction(null);
      setRevision((value) => value + 1);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const selected = id ? applications.find((item) => item._id === id) : undefined;
  const term = search.trim().toLowerCase();
  const visible = applications.filter((item) => !term || [item.businessName, item.applicant?.name, item.applicant?.email].some((value) => value?.toLowerCase().includes(term)));

  function actions(item: SellerApplication) {
    if (item.status !== "pending") return null;
    return <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => openAction(item, "approve")} className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted"><Check size={15} /> Approve</button>
      <button type="button" onClick={() => openAction(item, "reject")} className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"><X size={15} /> Reject</button>
    </div>;
  }

  return <div className="space-y-6">
    {id && <Link href="/dashboard/admin/sellers" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16} /> Seller management</Link>}
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{id ? "Seller application details" : "Seller management"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{id ? "Review the submitted business and account information." : "Review seller applications and approved seller records."}</p>
    </div>
    {loading ? <div role="status" aria-label="Loading sellers" className="space-y-3 rounded-xl border p-5">
      {[0, 1, 2].map((n) => <div key={n} className="h-12 animate-pulse rounded-md bg-muted" />)}
    </div> : error ? <div role="alert" className="rounded-xl border p-5">
      <p className="text-sm text-destructive">{error}</p>
      <button type="button" onClick={() => setRevision((value) => value + 1)} className="mt-3 rounded-md border px-3 py-2 text-sm">Retry</button>
    </div> : id ? selected ? <section className="space-y-5 rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">{selected.businessName}</h2><StatusBadge status={selected.status} /></div>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        {[
          ["Applicant", selected.applicant?.name],
          ["Email", selected.applicant?.email],
          ["Role", selected.applicant?.role],
          ["Seller account status", selected.applicant?.sellerStatus],
          ["User account", selected.applicant?.isBanned === undefined ? undefined : selected.applicant.isBanned ? "Banned" : "Active"],
          ["Application date", formatDate(selected.createdAt)],
        ].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value || "—"}</dd></div>)}
      </dl>
      {selected.businessDescription && <div><h3 className="text-sm font-medium">Business description</h3><p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{selected.businessDescription}</p></div>}
      {actions(selected)}
    </section> : <div className="rounded-xl border p-5 text-sm text-muted-foreground">Application not found.</div> : <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5">
      <h2 className="text-lg font-semibold">Seller applications</h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><span className="sr-only">Search loaded applications</span><Search size={16} className="absolute left-3 top-3 text-muted-foreground" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or business" className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm" /></label>
        <label><span className="sr-only">Application status</span><select value={status} onChange={(event) => setStatus(event.target.value as "all" | ApplicationStatus)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select></label>
      </div>
      {visible.length ? <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground"><tr>{["Seller / business", "Application", "Account", "Applied", "Actions"].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
          <tbody>{visible.map((item) => <tr key={item._id} className="border-t">
            <td className="px-4 py-3"><div className="font-medium">{item.businessName}</div><div className="text-xs text-muted-foreground">{item.applicant?.name || "—"} · {item.applicant?.email || "—"}</div></td>
            <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
            <td className="px-4 py-3">{item.applicant?.isBanned === undefined ? "—" : item.applicant.isBanned ? "Banned" : "Active"}<div className="text-xs text-muted-foreground">{item.applicant?.sellerStatus || "—"}</div></td>
            <td className="px-4 py-3">{formatDate(item.createdAt)}</td>
            <td className="px-4 py-3"><Link href={"/dashboard/admin/sellers/" + item._id} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">View <ExternalLink size={14} /></Link></td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No seller applications found.</p>}
    </section>}
    <dialog ref={dialog} onCancel={(event) => { if (busy) event.preventDefault(); else setAction(null); }} onClose={() => { if (!busy) setAction(null); }} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-background p-6 text-foreground shadow-xl backdrop:bg-black/40">
      {action && <div className="space-y-4">
        <h2 className="text-lg font-semibold">{action.kind === "approve" ? "Approve" : "Reject"} application?</h2>
        <p className="text-sm text-muted-foreground">{action.application.businessName || action.application.businessName}</p>
        {action.kind === "reject" && <label className="block text-sm">Reason (optional)<textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} className="mt-2 min-h-20 w-full rounded-md border bg-background p-2" /><span className="text-xs text-muted-foreground">At least 5 characters if provided.</span></label>}
        <div className="flex justify-end gap-2">
          <button type="button" disabled={busy} onClick={() => setAction(null)} className="rounded-md border px-3 py-2 text-sm">Cancel</button>
          <button type="button" disabled={busy || (action.kind === "reject" && !!reason.trim() && reason.trim().length < 5)} onClick={() => void submitAction()} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-50">{busy ? "Processing…" : "Confirm"}</button>
        </div>
      </div>}
    </dialog>
  </div>;
}