"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    ArrowUpRight,
    BarChart3,
    CreditCard,
    Heart,
    LayoutDashboard,
    Package,
    Plus,
    ShoppingBag,
    Star,
    Store,
    UserRound,
    type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type DashboardUser = {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
};

type NavigationItem = {
    label: string;
    href: string;
    icon: LucideIcon;
};

type SidebarProps = {
    user: DashboardUser | null;
    onNavigate?: () => void;
};

const mainNavigation: NavigationItem[] = [
    {
        label: "Overview",
        href: "/dashboard/user",
        icon: LayoutDashboard,
    },
    {
        label: "My Orders",
        href: "/dashboard/user/orders",
        icon: Package,
    },
    {
        label: "Wishlist",
        href: "/dashboard/user/wishlist",
        icon: Heart,
    },
    {
        label: "My Reviews",
        href: "/dashboard/user/reviews",
        icon: Star,
    },
];

const sellerNavigation: NavigationItem[] = [
    {
        label: "Overview",
        href: "/dashboard/seller",
        icon: LayoutDashboard,
    },
    {
        label: "My Listings",
        href: "/dashboard/seller/listings",
        icon: Package,
    },
    {
        label: "Create Listing",
        href: "/dashboard/seller/listings/create",
        icon: Plus,
    },
    {
        label: "My Sales",
        href: "/dashboard/seller/sales",
        icon: ShoppingBag,
    },
    {
        label: "My Purchases",
        href: "/dashboard/seller/purchases",
        icon: ShoppingBag,
    },
    {
        label: "Profile Settings",
        href: "/dashboard/seller/profile",
        icon: UserRound,
    },
];

const accountNavigation: NavigationItem[] = [
    {
        label: "Payments",
        href: "/dashboard/user/payments",
        icon: CreditCard,
    },
    {
        label: "Become a Seller",
        href: "/dashboard/user/become-seller",
        icon: Store,
    },
    {
        label: "My Profile",
        href: "/dashboard/user/profile",
        icon: UserRound,
    },
];

const adminNavigation: NavigationItem[] = [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: UserRound },
    { label: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Listings", href: "/dashboard/admin/listings", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Heart },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    { label: "Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
];

function getInitials(name?: string | null) {
    if (!name?.trim()) return "U";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
}

function UserAvatar({
    user,
}: {
    user: DashboardUser | null;
}) {
    return (
        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/15 bg-primary/10 text-sm font-bold text-primary">
            {user?.image ? (
                <Image
                    src={user.image}
                    alt={user.name || "User avatar"}
                    fill
                    sizes="40px"
                    unoptimized
                    className="object-cover"
                />
            ) : (
                getInitials(user?.name)
            )}
        </div>
    );
}

function NavigationLink({
    item,
    onNavigate,
}: {
    item: NavigationItem;
    onNavigate?: () => void;
}) {
    const pathname = usePathname();
    const Icon = item.icon;

    const isActive =
        item.href === "/dashboard/user" ||
            item.href === "/dashboard/admin" ||
            item.href === "/dashboard/seller"
            ? pathname === item.href
            : (pathname === item.href || pathname.startsWith(`${item.href}/`)) &&
            !(item.href === "/dashboard/seller/listings" &&
                (pathname === "/dashboard/seller/listings/create" ||
                    pathname.startsWith("/dashboard/seller/listings/create/")));

    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/15"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
        >
            <Icon
                className={cn(
                    "size-[17px] shrink-0 transition-transform duration-200",
                    !isActive && "group-hover:scale-110"
                )}
                strokeWidth={1.9}
            />

            <span className="flex-1">{item.label}</span>

            {isActive && (
                <span className="size-1.5 rounded-full bg-primary-foreground/80" />
            )}
        </Link>
    );
}

export default function Sidebar({
    user,
    onNavigate,
}: SidebarProps) {
    const userRole = user?.role || "user";
    const isAdmin = userRole === "admin";
    const isSeller = userRole === "seller";
    const isUser = userRole === "user";

    return (
        <div className="flex h-full flex-col border-r border-sidebar-border bg-sidebar px-4 py-5">
            {/* Brand */}
            <Link
                href="/"
                onClick={onNavigate}
                className="group mb-9 flex items-center gap-3 px-2"
            >
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-200 group-hover:-rotate-6">
                    <ShoppingBag className="size-5" strokeWidth={2} />
                </div>

                <div>
                    <p className="text-lg font-bold tracking-tight text-sidebar-foreground">
                        Bechedaw<span className="text-primary">.</span>
                    </p>

                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.17em] text-muted-foreground">
                        {isAdmin ? "Admin Workspace" : isSeller ? "Seller Workspace" : "Buyer Workspace"}
                    </p>
                </div>
            </Link>

            {/* Main Navigation */}
            <nav className="flex-1 space-y-7 overflow-y-auto">
                <div className="space-y-2">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                        Workspace
                    </p>

                    <div className="space-y-1">
                        {isAdmin
                            ? adminNavigation.map((item) => (
                                <NavigationLink
                                    key={item.href}
                                    item={item}
                                    onNavigate={onNavigate}
                                />
                            ))
                            : isSeller
                                ? sellerNavigation.map((item) => (
                                    <NavigationLink
                                        key={item.href}
                                        item={item}
                                        onNavigate={onNavigate}
                                    />
                                ))
                                : mainNavigation.map((item) => (
                                    <NavigationLink
                                        key={item.href}
                                        item={item}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                    </div>
                </div>
            </nav>

            {isUser && (
                <div className="space-y-2">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                        Account
                    </p>

                    <div className="space-y-1">
                        {accountNavigation.map((item) => (
                            <NavigationLink
                                key={item.href}
                                item={item}
                                onNavigate={onNavigate}
                            />
                        ))}
                    </div>
                </div>
            )}

            {isSeller && (
                <div className="mb-4 overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.06] p-4">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Plus className="size-4" />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-sidebar-foreground">
                        List a new product
                    </h3>

                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        Add fresh inventory to reach more buyers.
                    </p>

                    <Link
                        href="/dashboard/seller/listings/create"
                        onClick={onNavigate}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/75"
                    >
                        Create listing
                        <ArrowUpRight className="size-3.5" />
                    </Link>
                </div>
            )}

            {/* User Profile - show for all roles */}
            <Link
                href={isSeller ? "/dashboard/seller/profile" : "/dashboard/user/profile"}
                onClick={onNavigate}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-sidebar-border bg-background/50 p-3 transition-colors hover:bg-sidebar-accent"
            >
                <UserAvatar user={user} />

                <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-sidebar-foreground">
                        {user?.name || "Your Account"}
                    </p>

                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                        {user?.email || "Account profile"}
                    </p>
                </div>

                <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
            </Link>

            <p className="mt-4 text-center text-[10px] text-muted-foreground/70">
                Bechedaw Community Marketplace
            </p>
        </div>
    );
}
