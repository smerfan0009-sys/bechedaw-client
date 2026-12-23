import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
    active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    processing: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    rejected: "bg-red-500/10 text-red-700 dark:text-red-400",
    cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
    failed: "bg-red-500/10 text-red-700 dark:text-red-400",
    banned: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export default function StatusBadge({ status }: { status: string }) {
    const key = status.toLowerCase();
    return (
        <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize", tones[key] ?? "bg-muted text-muted-foreground")}>
            {status.replace(/[_-]/g, " ")}
        </span>
    );
}