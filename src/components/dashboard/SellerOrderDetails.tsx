"use client";

import {
    useCallback,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    ArrowLeft,
    MapPin,
    Package,
    RefreshCw,
    User,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type Person = {
    _id?: string;
    name?: string;
    email?: string;
    phone?: string;
};

type Order = {
    _id: string;
    listingId: string;
    buyerId: string;
    sellerId: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    updatedAt?: string;
    shippingAddress?: Record<string, unknown>;
    listing?: {
        title?: string;
        description?: string;
    } | null;
    buyer?: Person | null;
    seller?: Person | null;
    payment?: {
        method?: string;
        transactionId?: string;
        status?: string;
    } | null;
};

type Props = {
    id: string;
    mode: "sales" | "purchases";
};

const statusStyles: Record<string, string> = {
    pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    confirmed: "border-blue-500/20 bg-blue-500/10 text-blue-600",
    shipped: "border-violet-500/20 bg-violet-500/10 text-violet-600",
    delivered: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    cancelled: "border-red-500/20 bg-red-500/10 text-red-600",
    refunded: "border-border bg-muted text-muted-foreground",
    paid: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    failed: "border-red-500/20 bg-red-500/10 text-red-600",
    unpaid: "border-amber-500/20 bg-amber-500/10 text-amber-600",
};

function formatDate(value?: string) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
    }).format(date);
}

function formatMoney(value?: number) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        return "—";
    }

    return `৳${value.toLocaleString("en-BD")}`;
}

function formatLabel(value?: string) {
    if (!value) return "—";

    return value
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatAddressValue(value: unknown): string {
    if (value === null || value === undefined) return "—";

    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (Array.isArray(value)) {
        return value.map(formatAddressValue).join(", ");
    }

    if (typeof value === "object") {
        return Object.entries(value)
            .map(([key, item]) => `${formatLabel(key)}: ${formatAddressValue(item)}`)
            .join(", ");
    }

    return "—";
}

function InfoRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-1 border-b py-3 text-sm last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words font-medium sm:text-right">
                {children || "—"}
            </dd>
        </div>
    );
}

function Section({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-3 font-semibold">{title}</h2>
            {children}
        </section>
    );
}

function StatusBadge({ value }: { value?: string }) {
    const normalized = value?.toLowerCase() || "";

    return (
        <span
            className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[normalized] ||
                "border-border bg-muted text-muted-foreground"
                }`}
        >
            {formatLabel(value)}
        </span>
    );
}

export default function SellerOrderDetails({ id, mode }: Props) {
    const router = useRouter();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryKey, setRetryKey] = useState(0);

    const backHref =
        mode === "sales"
            ? "/dashboard/seller/sales"
            : "/dashboard/seller/purchases";

    const loadOrder = useCallback(async () => {
        const result = await apiRequest<Order>(
            `/orders/${encodeURIComponent(id)}`
        );

        if (!result || !result._id) {
            throw new Error("Order information is unavailable.");
        }

        return result;
    }, [id]);

    useEffect(() => {
        let active = true;

        async function load() {
            try {
                const result = await loadOrder();

                if (active) {
                    setOrder(result);
                    setError("");
                }
            } catch (err) {
                if (active) {
                    const message =
                        err instanceof Error
                            ? err.message
                            : "Unable to load order details.";

                    setError(message);
                    setOrder(null);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            active = false;
        };
    }, [loadOrder, retryKey]);

    function retry() {
        setLoading(true);
        setError("");
        setRetryKey((current) => current + 1);
    }

    if (loading) {
        return (
            <main className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
                <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                <div className="h-28 animate-pulse rounded-xl bg-muted" />
                <div className="grid gap-5 lg:grid-cols-2">
                    <div className="h-56 animate-pulse rounded-xl bg-muted" />
                    <div className="h-56 animate-pulse rounded-xl bg-muted" />
                </div>
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="mx-auto max-w-6xl space-y-5 p-4 md:p-8">
                <Link
                    href={backHref}
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                    <ArrowLeft size={16} />
                    Back to {mode === "sales" ? "sales" : "purchases"}
                </Link>

                <section
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-card p-8 text-center"
                >
                    <Package className="mx-auto mb-3 text-muted-foreground" size={32} />
                    <h2 className="font-semibold">Unable to load order</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {error || "The requested order could not be found."}
                    </p>

                    <button
                        type="button"
                        onClick={retry}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
                    >
                        <RefreshCw size={15} />
                        Retry
                    </button>
                </section>
            </main>
        );
    }

    const person = mode === "sales" ? order.buyer : order.seller;
    const personTitle = mode === "sales" ? "Buyer information" : "Seller information";

    const addressEntries = Object.entries(order.shippingAddress || {}).filter(
        ([, value]) => value !== null && value !== undefined && value !== ""
    );

    return (
        <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
            <Link
                href={backHref}
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
                <ArrowLeft size={16} />
                Back to {mode === "sales" ? "sales" : "purchases"}
            </Link>

            <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">Order details</p>
                    <h1 className="mt-1 break-all text-xl font-semibold sm:text-2xl">
                        {order._id}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {mode === "sales"
                            ? "Manage and review an order for your listing."
                            : "View information about your purchase."}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <StatusBadge value={order.status} />
                    <StatusBadge value={order.paymentStatus} />
                </div>
            </header>

            <div className="grid items-start gap-5 lg:grid-cols-2">
                <div className="space-y-5">
                    <Section title="Order information">
                        <dl>
                            <InfoRow label="Order ID">
                                <span className="break-all font-mono text-xs">{order._id}</span>
                            </InfoRow>
                            <InfoRow label="Amount">{formatMoney(order.amount)}</InfoRow>
                            <InfoRow label="Order status">
                                <StatusBadge value={order.status} />
                            </InfoRow>
                            <InfoRow label="Payment status">
                                <StatusBadge value={order.paymentStatus} />
                            </InfoRow>
                            <InfoRow label="Created">{formatDate(order.createdAt)}</InfoRow>
                            <InfoRow label="Last updated">{formatDate(order.updatedAt)}</InfoRow>
                        </dl>
                    </Section>

                    <Section title="Listing information">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-primary/10 p-3 text-primary">
                                <Package size={22} />
                            </div>

                            <div className="min-w-0">
                                <h3 className="break-words font-medium">
                                    {order.listing?.title || "Listing information unavailable"}
                                </h3>
                                <p className="mt-1 break-all text-xs text-muted-foreground">
                                    Listing ID: {order.listingId}
                                </p>
                            </div>
                        </div>

                        {order.listing?.description && (
                            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                                {order.listing.description}
                            </p>
                        )}
                    </Section>

                    <Section title={personTitle}>
                        <div className="mb-3 flex items-center gap-3">
                            <div className="rounded-full bg-primary/10 p-3 text-primary">
                                <User size={20} />
                            </div>
                            <div className="min-w-0">
                                <p className="font-medium">{person?.name || "Name unavailable"}</p>
                                <p className="break-all text-xs text-muted-foreground">
                                    {person?.email || "Email unavailable"}
                                </p>
                            </div>
                        </div>

                        <dl>
                            <InfoRow label="Name">{person?.name}</InfoRow>
                            <InfoRow label="Email">
                                {person?.email ? (
                                    <a
                                        href={`mailto:${person.email}`}
                                        className="hover:text-primary"
                                    >
                                        {person.email}
                                    </a>
                                ) : null}
                            </InfoRow>
                            <InfoRow label="Phone">
                                {person?.phone ? (
                                    <a
                                        href={`tel:${person.phone}`}
                                        className="hover:text-primary"
                                    >
                                        {person.phone}
                                    </a>
                                ) : null}
                            </InfoRow>
                            <InfoRow label="User ID">
                                <span className="break-all font-mono text-xs">
                                    {mode === "sales" ? order.buyerId : order.sellerId}
                                </span>
                            </InfoRow>
                        </dl>
                    </Section>
                </div>

                <div className="space-y-5">
                    <Section title="Payment information">
                        <dl>
                            <InfoRow label="Payment status">
                                <StatusBadge value={order.payment?.status || order.paymentStatus} />
                            </InfoRow>
                            <InfoRow label="Payment method">
                                {formatLabel(order.payment?.method)}
                            </InfoRow>
                            <InfoRow label="Transaction ID">
                                <span className="break-all font-mono text-xs">
                                    {order.payment?.transactionId || "—"}
                                </span>
                            </InfoRow>
                            <InfoRow label="Total amount">{formatMoney(order.amount)}</InfoRow>
                        </dl>
                    </Section>

                    <Section title="Shipping address">
                        {addressEntries.length > 0 ? (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-primary">
                                    <MapPin size={18} />
                                    <span className="text-sm font-medium">Delivery address</span>
                                </div>

                                <dl>
                                    {addressEntries.map(([key, value]) => (
                                        <InfoRow key={key} label={formatLabel(key)}>
                                            {formatAddressValue(value)}
                                        </InfoRow>
                                    ))}
                                </dl>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Shipping address is unavailable.
                            </p>
                        )}
                    </Section>

                    <Section title="Order summary">
                        <dl>
                            <InfoRow label="Product">
                                {order.listing?.title || "—"}
                            </InfoRow>
                            <InfoRow label="Order date">{formatDate(order.createdAt)}</InfoRow>
                            <InfoRow label="Order status">
                                {formatLabel(order.status)}
                            </InfoRow>
                            <InfoRow label="Total">{formatMoney(order.amount)}</InfoRow>
                        </dl>
                    </Section>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={() => router.push(backHref)}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
                >
                    Back to orders
                </button>
            </div>
        </main>
    );
}