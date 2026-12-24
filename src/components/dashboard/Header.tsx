"use client";

import Image from "next/image";
import Link from "next/link";
import {
    Bell,
    ChevronRight,
} from "lucide-react";

import type { DashboardUser } from "./Sidebar";

type HeaderProps = {
    user: DashboardUser | null;
    title: string;
    onMenuClick?: () => void;
    onLogout: () => void;
    isLoggingOut: boolean;
};

function getInitials(name?: string | null) {
    if (!name?.trim()) return "U";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
}

function Avatar({ user,
}: {
    user: DashboardUser | null;
}) {
    return (<div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/15 bg-primary/10 text-sm font-bold text-primary">
        {user?.image ? (<Image
            src={user.image}
            alt={user.name || "User avatar"}
            fill
            sizes="40px"
            unoptimized
            className="object-cover"
        />) : (getInitials(user?.name)
        )}        </div>);
}

export default function Header({ user,
    title, }: HeaderProps) {
    return (
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
            <div className="flex min-h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                {/* Page Information */}
                <div className="flex min-w-0 items-center gap-3">
                    <div className="min-w-0">
                        {user?.role === "admin" && (
                            <nav aria-label="Breadcrumb" className="mb-0.5 hidden items-center gap-2 text-[11px] font-medium text-muted-foreground sm:flex">
                                <Link href="/dashboard/admin" className="transition-colors hover:text-primary">Admin Dashboard</Link>
                                <ChevronRight className="size-3" aria-hidden="true" />
                                <span aria-current="page">{title}</span>
                            </nav>
                        )}
                        <div className={user?.role === "admin" ? "hidden" : "mb-0.5 hidden items-center gap-2 sm:flex"}>
                            <span className="text-[11px] font-medium text-muted-foreground">
                                {user?.role === "admin"
                                    ? "Admin Dashboard"
                                    : user?.role === "seller"
                                        ? "Seller Dashboard"
                                        : "Buyer Dashboard"}
                            </span>

                            <span className="size-1 rounded-full bg-primary/50" />

                            <span className="text-[11px] font-medium text-muted-foreground">
                                {title}
                            </span>
                        </div>

                        <h1 className="truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
                            {title}{" "}
                            {user?.role && user.role !== "user" && (
                                <span className="ms-1 text-[0.8em] font-normal">
                                    ({user.role.toUpperCase()})
                                </span>
                            )}
                        </h1>
                    </div>
                </div>

                {/* Header Actions */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    {/* Notifications: UI only until API is connected */}
                    <button
                        type="button"
                        disabled
                        aria-label="Notifications coming soon"
                        title="Notifications coming soon"
                        className="relative flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed"
                    >
                        <Bell className="size-[18px]" />
                    </button>

                    <div className="h-8 w-px bg-border" />
                </div>
            </div>
        </header>
    );
}
