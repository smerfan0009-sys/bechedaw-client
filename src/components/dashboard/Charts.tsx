"use client";

import type { ReactNode } from "react";
import { ResponsiveContainer } from "recharts";
import EmptyState from "@/components/shared/EmptyState";

export function ChartCard({ title, description, hasData, children }: {
    title: string;
    description?: string;
    hasData: boolean;
    children: ReactNode;
}) {
    return (
        <section className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            {hasData ? <div className="mt-5 h-64 min-w-0 sm:h-72"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
                : <EmptyState title="No chart data" description="Data will appear when it is available." />}
        </section>
    );
}