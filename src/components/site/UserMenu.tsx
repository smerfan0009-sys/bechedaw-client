
"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  Store,
  Package,
  Settings,
  LogOut,
  ChevronDown,
  User,
  Shield,
  Crown,
  Heart,
  ShoppingBag,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { authClient } from "@/lib/auth-client";

interface MenuLinkProps {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  isActive?: boolean;
  badge?: string;
  badgeVariant?: "default" | "premium" | "pending";
}

const EXACT_ONLY_ROUTES = new Set([
  "/dashboard/user",
  "/dashboard/seller",
  "/dashboard/admin",
]);

function MenuLink({
  href,
  icon,
  children,
  isActive = false,
  badge,
  badgeVariant = "default",
}: MenuLinkProps) {
  const badgeStyles = {
    default: "bg-muted text-muted-foreground",
    premium: "bg-primary/15 text-primary border border-primary/25",
    pending:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25",
  };

  return (
    <DropdownMenuItem
      render={<Link href={href} />}
      className={cn(
        "group relative rounded-xl px-2.5 py-2 text-sm transition-all duration-150",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-foreground hover:bg-accent focus:bg-accent"
      )}
    >
      <motion.div
        whileHover={{ x: 3 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className="flex w-full items-center gap-3"
      >
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
            isActive
              ? "bg-primary/15 text-primary"
              : "bg-muted text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary"
          )}
        >
          {icon}
        </span>

        <span
          className={cn(
            "flex-1 truncate font-medium",
            isActive ? "text-primary" : "text-foreground"
          )}
        >
          {children}
        </span>

        {badge && (
          <Badge
            variant="secondary"
            className={cn(
              "px-2 py-0.5 text-[11px] font-medium capitalize",
              badgeStyles[badgeVariant]
            )}
          >
            {badge}
          </Badge>
        )}
      </motion.div>
    </DropdownMenuItem>
  );
}

function RoleBadge({
  role,
  sellerStatus,
}: {
  role: string;
  sellerStatus?: string;
}) {
  const roleConfig = {
    admin: {
      icon: Crown,
      classes:
        "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
    },
    seller: {
      icon: Shield,
      classes:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    user: {
      icon: User,
      classes: "bg-primary/15 text-primary border-primary/30",
    },
  };

  const statusStyles: Record<string, string> = {
    approved: "text-emerald-700 dark:text-emerald-300",
    pending: "text-amber-700 dark:text-amber-300",
    rejected: "text-rose-700 dark:text-rose-300",
  };

  const config =
    roleConfig[role as keyof typeof roleConfig] || roleConfig.user;

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.classes
      )}
    >
      <Icon className="h-3 w-3" strokeWidth={2.4} />

      {role.charAt(0).toUpperCase() + role.slice(1)}

      {role === "seller" && sellerStatus && sellerStatus !== "none" && (
        <span
          className={cn(
            "ml-0.5 rounded bg-background/80 px-1.5 py-0.5 text-[10px] font-semibold",
            statusStyles[sellerStatus] || "text-muted-foreground"
          )}
        >
          {sellerStatus.charAt(0).toUpperCase() + sellerStatus.slice(1)}
        </span>
      )}
    </span>
  );
}

export function UserMenu({
  isAuthenticated,
  isAuthPending,
}: {
  isAuthenticated: boolean;
  isAuthPending: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Session is used only to read user profile data.
  // Authentication UI state is controlled by the Navbar props.
  const { data: session } = authClient.useSession();

  const user = session?.user ?? null;

  if (isAuthPending) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton
          className="h-9 w-9 rounded-full"
          aria-label="Loading avatar"
        />
        <Skeleton
          className="hidden h-5 w-20 rounded-md sm:block"
          aria-label="Loading name"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="flex items-center gap-2"
      >
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/login" />}
          className={cn(
            "group relative h-9 whitespace-nowrap rounded-full border-border/80 bg-card/70 px-4 text-sm font-medium text-foreground",
            "transition-all duration-200 hover:border-primary/50 hover:bg-accent hover:text-primary",
            "active:scale-[0.98]"
          )}
        >
          <span>Login</span>
        </Button>

        <Button
          size="sm"
          nativeButton={false}
          render={<Link href="/register" />}
          className={cn(
            "group relative h-9 overflow-hidden whitespace-nowrap rounded-full px-5 text-sm font-semibold",
            "bg-gradient-to-b from-emerald-500 to-emerald-600 text-white",
            "dark:from-emerald-400 dark:to-emerald-500 dark:text-emerald-950",
            "shadow-[0_1px_0_0_rgba(255,255,255,0.35)_inset,0_6px_16px_-6px_rgba(5,150,105,0.65)]",
            "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.45)_inset,0_10px_22px_-6px_rgba(16,185,129,0.75)]",
            "active:translate-y-0 active:scale-[0.98]"
          )}
        >
          <span className="relative z-10 flex items-center gap-1.5">
            Get Started
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-full"
          />
        </Button>
      </motion.div>
    );
  }

  // The parent may report an authenticated session slightly before
  // the child session hook exposes the user profile.
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="hidden h-5 w-20 rounded-md sm:block" />
      </div>
    );
  }

  const isAdmin = user.role === "admin";

  // Only approved sellers can access the seller dashboard.
  const isSeller =
    user.role === "seller" && user.sellerStatus === "approved";

  const isPendingSeller =
    user.role === "seller" && user.sellerStatus === "pending";

  const profileHref = isSeller
    ? "/dashboard/seller/profile"
    : "/dashboard/user/profile";

  const isLinkActive = (href: string) => {
    if (!pathname) return false;
    if (pathname === href) return true;
    if (EXACT_ONLY_ROUTES.has(href)) return false;

    return pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const res = await authClient.signOut();

      if (res?.error) {
        toast.fromApiError(res.error, {
          fallback: "Couldn't sign you out. Please try again.",
        });
        return;
      }

      toast.success("Signed out successfully.");

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);
      toast.error("Couldn't sign you out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getInitials = (name?: string | null) => {
    if (!name?.trim()) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "group relative flex h-10 items-center gap-1.5 rounded-full border border-border bg-card pl-0.5 pr-2",
          "text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-accent",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        )}
        aria-label="User menu"
      >
        <div className="relative">
          <Avatar className="h-9 w-9 overflow-hidden ring-1 ring-border">
            <AvatarImage
              src={user.image ?? undefined}
              alt={user.name ?? "User"}
              className="h-full w-full object-cover"
            />

            <AvatarFallback className="flex h-full w-full items-center justify-center bg-primary text-xs font-bold text-primary-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <span
            className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500"
            aria-label="Online"
          />
        </div>

        <ChevronDown
          className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-72 min-w-[288px] rounded-2xl border border-border bg-popover/95 p-2.5 text-popover-foreground shadow-xl backdrop-blur-xl"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="pointer-events-none px-2 py-2.5 font-normal">
            <div className="flex items-start gap-3">
              <Avatar className="h-11 w-11 shrink-0 overflow-hidden ring-2 ring-primary/20">
                <AvatarImage
                  src={user.image ?? undefined}
                  alt={user.name ?? "User"}
                  className="h-full w-full object-cover"
                />

                <AvatarFallback className="flex h-full w-full items-center justify-center bg-primary text-base font-bold text-primary-foreground">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name}
                </p>

                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {user.email}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <RoleBadge
                    role={user.role || "user"}
                    sellerStatus={
                      user.sellerStatus as string | undefined
                    }
                  />
                </div>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5 bg-border" />

        <DropdownMenuGroup className="space-y-0.5">
          {isAdmin && (
            <MenuLink
              href="/dashboard/admin"
              icon={
                <Crown
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              }
              isActive={isLinkActive("/dashboard/admin")}
              badge="Admin"
              badgeVariant="premium"
            >
              Admin Dashboard
            </MenuLink>
          )}

          {isSeller && (
            <>
              <MenuLink
                href="/dashboard/seller"
                icon={
                  <Store
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                isActive={isLinkActive("/dashboard/seller")}
                badge="Seller"
                badgeVariant="premium"
              >
                Seller Dashboard
              </MenuLink>

              <MenuLink
                href="/dashboard/seller/listings"
                icon={
                  <Package
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                isActive={isLinkActive("/dashboard/seller/listings")}
              >
                My Listings
              </MenuLink>

              <MenuLink
                href="/dashboard/seller/purchases"
                icon={
                  <ShoppingBag
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                isActive={isLinkActive("/dashboard/seller/purchases")}
              >
                My Purchases
              </MenuLink>
            </>
          )}

          {!isAdmin && !isSeller && (
            <>
              <MenuLink
                href="/dashboard/user"
                icon={
                  <LayoutDashboard
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                isActive={isLinkActive("/dashboard/user")}
                badge={isPendingSeller ? "Pending" : undefined}
                badgeVariant={
                  isPendingSeller ? "pending" : "default"
                }
              >
                {isPendingSeller
                  ? "Dashboard (Pending)"
                  : "Dashboard"}
              </MenuLink>

              <MenuLink
                href="/dashboard/user/orders"
                icon={
                  <Package
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                isActive={isLinkActive("/dashboard/user/orders")}
              >
                My Orders
              </MenuLink>

              <MenuLink
                href="/dashboard/user/wishlist"
                icon={
                  <Heart
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                isActive={isLinkActive("/dashboard/user/wishlist")}
              >
                Wishlist
              </MenuLink>
            </>
          )}

          {!isAdmin && (
            <MenuLink
              href={profileHref}
              icon={
                <Settings
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              }
              isActive={isLinkActive(profileHref)}
            >
              Profile Settings
            </MenuLink>
          )}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5 bg-border" />

        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={isLoggingOut}
            onClick={handleLogout}
            className={cn(
              "group rounded-xl px-2.5 py-2 text-sm text-destructive transition-colors",
              "hover:bg-destructive/10 focus:bg-destructive/10 focus:text-destructive",
              isLoggingOut && "pointer-events-none opacity-60"
            )}
          >
            <motion.div
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="flex w-full items-center gap-3"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive transition-colors group-hover:bg-destructive/15">
                <LogOut
                  className="h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>

              <span className="font-medium">
                {isLoggingOut ? "Signing out..." : "Logout"}
              </span>
            </motion.div>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
