"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/dashboard/Charts";
import { apiRequest } from "@/lib/api";

type CategoryMetric = { name: string; listingCount: number };

export default function Page() {
    const [categories, setCategories] = useState<CategoryMetric[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        apiRequest<{ topCategories?: CategoryMetric[] }>("/analytics/admin/metrics")
            .then((data) => {
                if (active) setCategories(Array.isArray(data.topCategories)
                    ? data.topCategories.filter((item) => typeof item.name === "string" && Number.isFinite(item.listingCount))
                    : []);
            })
            .catch((err: unknown) => {
                if (active) setError(err instanceof Error ? err.message : "Unable to load analytics.");
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    if (loading) return <div className="h-80 animate-pulse rounded-2xl bg-muted" aria-label="Loading analytics" />;
    if (error) return <p role="alert" className="rounded-2xl border border-border bg-card p-5 text-sm text-destructive">{error}</p>;

    return (
        <ChartCard title="Listings by category" description="Listing counts for the top categories." hasData={categories.length > 0}>
            <BarChart data={categories} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="listingCount" name="Listings" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
        </ChartCard>
    );
}
