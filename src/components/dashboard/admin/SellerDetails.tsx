"use client";

import type { ReactNode } from "react";
import { Copy, ExternalLink, FileText, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "@/lib/toast";

type Application = {
    _id: string;
    userId: string;
    businessName: string;
    businessDescription?: string;
    status: "pending" | "approved" | "rejected";
    createdAt: string;
    nidOrDocument?: string;
    reviewedBy?: string;
    reviewedAt?: string;
    applicant?: {
        name?: string;
        email?: string;
        phone?: string;
        address?: unknown;
        profileImage?: string;
        role?: string;
        sellerStatus?: string;
        isBanned?: boolean;
    };
    reviewer?: {
        name?: string;
    };
};

const statusStyles = {
    pending: "bg-amber-100 text-amber-900",
    approved: "bg-emerald-100 text-emerald-900",
    rejected: "bg-red-100 text-red-900",
};

function formatDate(value?: string) {
    const date = new Date(value ?? "");
    return Number.isNaN(date.getTime())
        ? "—"
        : new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            timeZone: "Asia/Dhaka",
        }).format(date);
}

function formatAddress(value: unknown) {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";
    return Object.values(value)
        .filter((part) => typeof part === "string" && part.trim())
        .join(", ");
}

function Card({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="mb-4 font-semibold">{title}</h3>
            {children}
        </div>
    );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1 border-b py-3 text-sm last:border-0 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words font-medium sm:text-right">{children || "—"}</dd>
        </div>
    );
}

function CopyId({ value }: { value?: string }) {
    if (!value) return <>—</>;

    async function copy() {
        try {
            await navigator.clipboard.writeText(value as string);
            toast.success("ID copied.");
        } catch {
            toast.error("Could not copy the ID.");
        }
    }

    return (
        <button type="button" onClick={() => void copy()} title="Copy ID" className="inline-flex items-center gap-2 break-all font-mono text-xs hover:text-primary">
            {value}
            <Copy size={14} className="shrink-0" />
        </button>
    );
}

export default function SellerDetails({
    application,
    actions,
}: {
    application: Application;
    actions?: ReactNode;
}) {
    const { applicant, nidOrDocument } = application;
    const isLink = /^https?:\/\//i.test(nidOrDocument ?? "");

    return (
        <section className="space-y-5">
            <header className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center">
                {applicant?.profileImage ? (
                    <img src={applicant.profileImage} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" />
                ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
                        {application.businessName.charAt(0).toUpperCase()}
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-xl font-semibold">{application.businessName}</h2>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[application.status]}`}>
                            {application.status}
                        </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{applicant?.name || "Name not available"}</p>
                </div>
                {actions}
            </header>

            <div className="grid items-start gap-5 lg:grid-cols-2">
                <Card title="Seller details">
                    <dl>
                        <Row label="Seller ID"><CopyId value={application.userId} /></Row>
                        <Row label="Email">
                            {applicant?.email && (
                                <a href={`mailto:${applicant.email}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                                    <Mail size={14} /> {applicant.email}
                                </a>
                            )}
                        </Row>
                        <Row label="Phone">
                            {applicant?.phone && (
                                <a href={`tel:${applicant.phone}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                                    <Phone size={14} /> {applicant.phone}
                                </a>
                            )}
                        </Row>
                        <Row label="Address">
                            {formatAddress(applicant?.address) && (
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin size={14} className="shrink-0" /> {formatAddress(applicant?.address)}
                                </span>
                            )}
                        </Row>
                        <Row label="Role"><span className="capitalize">{applicant?.role || "—"}</span></Row>
                        <Row label="Seller status"><span className="capitalize">{applicant?.sellerStatus || "—"}</span></Row>
                        <Row label="Account">
                            {applicant?.isBanned === undefined ? "" : applicant.isBanned ? "Banned" : "Active"}
                        </Row>
                    </dl>
                </Card>

                <div className="space-y-5">

                    <Card title="Business">
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
                            {application.businessDescription?.trim() || "No description provided."}
                        </p>
                    </Card>

                    <Card title="NID or document">
                        {isLink ? (
                            <a href={nidOrDocument} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted">
                                <FileText size={16} /> View document <ExternalLink size={14} />
                            </a>
                        ) : (
                            <p className="break-all text-sm">{nidOrDocument || "No document available."}</p>
                        )}
                    </Card>

                    <Card title="Application history">
                        <dl>
                            <Row label="Application ID"><CopyId value={application._id} /></Row>
                            <Row label="Submitted">{formatDate(application.createdAt)}</Row>
                            <Row label="Reviewed">{formatDate(application.reviewedAt)}</Row>
                            <Row label="Reviewed by">
                                {application.reviewer?.name || "Unknown Admin"}
                            </Row>                        </dl>
                    </Card>
                </div>
            </div>
        </section>
    );
}