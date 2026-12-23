import { AlertCircle, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export default function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
    return (
        <div className="rounded-lg bg-destructive/10 border-destructive/25 p-6 text-center">
            <div className="mx-auto size-12 flex items-center justify-center rounded-xl bg-destructive/20 text-destructive mb-4">
                <AlertCircle className="size-6" />
            </div>
            <h3 className="text-base font-semibold text-destructive">{error}</h3>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-4 px-4 py-2 rounded-lg border border-destructive/20 text-destructive/60 hover:bg-destructive/20 transition-colors"
                >
                    Retry
                </button>
            )}
        </div>
    );
}