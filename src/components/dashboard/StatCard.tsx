import type { LucideIcon } from "lucide-react";

type StatCardProps = {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
};

export default function StatCard({ title, value, icon: Icon, trend }: StatCardProps) {
    return (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{value}</p>
                    {trend && <p className="mt-2 text-xs text-muted-foreground">{trend}</p>}
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                </span>
            </div>
        </section>
    );
}