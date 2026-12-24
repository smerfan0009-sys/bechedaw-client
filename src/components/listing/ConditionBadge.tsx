import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const CONDITIONS = [
    { label: "Brand New", value: "new" },
    { label: "Like New", value: "like-new" },
    { label: "Used", value: "used" },
    { label: "Refurbished", value: "refurbished" },
];

export default function ConditionBadge({
    condition,
    className,
}: {
    condition: string;
    className?: string;
}) {
    return (
        <Badge
            className={cn(
                "bg-background/90 text-foreground border-0 shadow-sm text-[11px] font-semibold capitalize px-2.5 py-0.5",
                className
            )}
        >
            {condition.replace("-", " ")}
        </Badge>
    );
}
