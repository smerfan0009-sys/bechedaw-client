import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border/60">
      <p className="text-sm text-muted-foreground">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        <span className="font-semibold text-foreground">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-xl gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        {pages.map((p, index) => (
          <div key={p} className="flex items-center gap-1.5">
            {index > 0 && pages[index - 1] !== p - 1 && (
              <span className="px-1 text-muted-foreground">...</span>
            )}
            <Button
              type="button"
              variant={p === page ? "default" : "outline"}
              size="sm"
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPageChange(p)}
              className="h-9 w-9 p-0 rounded-xl"
            >
              {p}
            </Button>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-xl gap-1"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
