import { Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export default function EmptyState({ title, description, icon: Icon = Inbox, action }: {
    title: string;
    description?: string;
    icon?: LucideIcon;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center px-4 py-12 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground"><Icon className="size-6" /></span>
            <h3 className="text-base font-semibold text-foreground">{title}</h3>
            {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}