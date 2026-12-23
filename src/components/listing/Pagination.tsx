"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface PaginationProps {
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  total,
  page,
  limit,
  onPageChange,
  className,
}: PaginationProps) {
  const pathname = usePathname();
  const searchParams = new URLSearchParams(
    pathname.includes("?") ? pathname.split("?")[1] : ""
  );

  // Keep current filter params when changing page
  const currentFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (searchParams.get("category")) params.append("category", searchParams.get("category")!);
    if (searchParams.get("minPrice")) params.append("minPrice", searchParams.get("minPrice")!);
    if (searchParams.get("maxPrice")) params.append("maxPrice", searchParams.get("maxPrice")!);
    if (searchParams.get("condition")) params.append("condition", searchParams.get("condition")!);
    if (searchParams.get("query")) params.append("query", searchParams.get("query")!);
    return params.toString();
  }, [searchParams]);

  const totalPages = Math.ceil(total / limit);
  const prevPage = page > 1 ? page - 1 : 1;
  const nextPage = page < totalPages ? page + 1 : totalPages;

  return (
    <div className={cn("flex justify-center mt-6", className)}>
      <div className="flex items-center gap-2">
        {/* Prev button */}
        <button
          onClick={() => onPageChange(prevPage)}
          disabled={page <= 1}
          className={cn(
            "px-3 py-1.5 rounded-lg border border-border hover:bg-accent text-sm",
            "disabled:opacity-50 disabled:pointer-events-none"
          )}
        >
          Prev
        </button>

        {/* Page numbers */}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
          const isActive = pageNum === page;
          return (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              className={cn(
                "px-3 py-1.5 rounded-lg border border-border",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
              )}
              disabled={isActive}
            >
              {pageNum}
            </button>
          );
        })}

        {/* Next button */}
        <button
          onClick={() => onPageChange(nextPage)}
          disabled={page >= totalPages}
          className={cn(
            "px-3 py-1.5 rounded-lg border border-border hover:bg-accent text-sm",
            "disabled:opacity-50 disabled:pointer-events-none"
          )}
        >
          Next
        </button>
      </div>
    </div>
  );
}