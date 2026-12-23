"use client";

import type { ReactNode } from "react";
import EmptyState from "@/components/shared/EmptyState";
import { cn } from "@/lib/utils";

export type TableColumn<T> = {
    key: string;
    heading: ReactNode;
    cell: (row: T) => ReactNode;
    className?: string;
};

type DataTableProps<T> = {
    columns: TableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string;
    loading?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    toolbar?: ReactNode;
    pagination?: ReactNode;
    caption: string;
};

export default function DataTable<T>({ columns, rows, rowKey, loading, emptyTitle = "No results", emptyDescription, toolbar, pagination, caption }: DataTableProps<T>) {
    return (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {toolbar && <div className="border-b border-border p-4 sm:p-6">{toolbar}</div>}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <caption className="sr-only">{caption}</caption>
                    <thead className="bg-muted/40 text-xs font-medium text-muted-foreground">
                        <tr>{columns.map(column => <th key={column.key} scope="col" className={cn("whitespace-nowrap px-4 py-3 sm:px-6", column.className)}>{column.heading}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {loading ? <tr><td colSpan={columns.length} className="px-6 py-8"><div role="status" className="space-y-3"><span className="sr-only">Loading</span>{[0, 1, 2].map(n => <div key={n} className="h-5 animate-pulse rounded-lg bg-muted" />)}</div></td></tr>
                            : rows.length === 0 ? <tr><td colSpan={columns.length}><EmptyState title={emptyTitle} description={emptyDescription} /></td></tr>
                            : rows.map(row => <tr key={rowKey(row)} className="transition-colors hover:bg-muted/30">{columns.map(column => <td key={column.key} className={cn("px-4 py-4 align-middle sm:px-6", column.className)}>{column.cell(row)}</td>)}</tr>)}
                    </tbody>
                </table>
            </div>
            {pagination && <div className="border-t border-border p-4 sm:px-6">{pagination}</div>}
        </section>
    );
}