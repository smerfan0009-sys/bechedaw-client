import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export default function SellerSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  children?: ReactNode;
}) {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {children ?? (
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
          <h2 className="mt-4 font-semibold">Coming soon</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This section is not available yet.
          </p>
        </div>
      )}
    </section>
  );
}
