"use client";

import type { ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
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
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/hooks/useAuth";

interface MenuLinkProps {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  badge?: string;
  badgeVariant?: "default" | "premium" | "pending";
}

function MenuLink({
  href,
  icon,
  children,
  badge,
  badgeVariant = "default",
}: MenuLinkProps) {
  const badgeStyles = {
    default: "bg-neutral-100 text-neutral-600",
    premium: "bg-primary-100 text-primary-700",
    pending: "bg-amber-100 text-amber-700",
  };

  return (
    <DropdownMenuItem
      render={<Link href={href} />}
      className={cn(
        "relative rounded-md px-3 py-2.5 text-sm transition-all duration-150",
        "hover:bg-neutral-50 focus:bg-neutral-50",
        "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95"
      )}
    >
      <motion.div
        whileHover={{ x: 4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className="flex w-full items-center gap-3"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-50 text-neutral-600 transition-colors group-hover:bg-primary-50 group-hover:text-primary-600">
          {icon}
        </span>
        <span className="flex-1 text-neutral-700 font-medium">{children}</span>
        {badge && (
          <Badge
            variant="secondary"
            className={cn(
              "text-xs capitalize px-2 py-0.5",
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

function RoleBadge({ role, sellerStatus }: { role: string; sellerStatus?: string }) {
  const roleConfig = {
    admin: { icon: Crown, bg: "bg-purple-100", text: "text-purple-700", border: "border-purple-200" },
    seller: { icon: Shield, bg: "bg-emerald-100", text: "text-emerald-700", border: "border-emerald-200" },
    user: { icon: User, bg: "bg-primary-100", text: "text-primary-700", border: "border-primary-200" },
  };

  const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.user;
  const Icon = config.icon;

  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border", config.bg, config.text, config.border)}>
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {role.charAt(0).toUpperCase() + role.slice(1)}
      {role === "seller" && sellerStatus && (
        <span className="ml-1 px-1.5 py-0.5 text-[10px] font-semibold rounded bg-white/70 text-amber-700">
          {sellerStatus.charAt(0).toUpperCase() + sellerStatus.slice(1)}
        </span>
      )}
    </span>
  );
}

export function UserMenu() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    isPending,
    canAccessSellerDashboard,
    canAccessAdminDashboard,
  } = useAuth();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (isPending) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2"
      >
        <Skeleton className="h-9 w-9 rounded-full" aria-label="Loading avatar" />
        <Skeleton className="h-5 w-20 rounded-md" aria-label="Loading name" />
      </motion.div>
    );
  }

  if (!isAuthenticated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex items-center gap-2"
      >
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/login" />}
          className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
        >
          Login
        </Button>
        <Button
          size="sm"
          nativeButton={false}
          render={<Link href="/register" />}
          className="px-4 py-2 text-sm font-medium rounded-lg transition-all hover:shadow-md hover:shadow-primary-200"
        >
          Get Started
        </Button>
      </motion.div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="relative flex h-9 w-9 rounded-full items-center justify-center p-0 transition-all duration-200 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          aria-label="User menu"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={user?.id}
              initial={{ scale: 0, opacity: 0, rotate: -180 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0, rotate: 180 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="relative"
            >
              <Avatar className="h-9 w-9 overflow-hidden ring-2 ring-white shadow-sm hover:ring-2 hover:ring-primary-200 transition-all duration-200">
                <AvatarImage
                  src={user?.image ?? undefined}
                  alt={user?.name ?? "User"}
                  className="rounded-full h-full w-full object-cover"
                />
                <AvatarFallback
                  className={cn(
                    "rounded-full flex items-center justify-center font-bold bg-gradient-to-br from-primary-500 to-primary-700 text-white",
                    "h-full w-full"
                  )}
                >
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
              {/* Online indicator */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white shadow-sm"
                aria-label="Online"
              />
            </motion.div>
          </AnimatePresence>
          <ChevronDown
            className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 text-neutral-400 transition-transform duration-200"
            aria-hidden="true"
          />
        </motion.button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={cn(
          "w-72 min-w-[288px] p-3",
          "bg-white/95 backdrop-blur-xl border border-neutral-200/50 shadow-xl",
          "rounded-2xl ring-1 ring-neutral-200/50",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-2",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:slide-out-to-top-2"
        )}
        sideOffset={10}
      >
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {/* User Profile Header */}
          <DropdownMenuLabel className="px-2 py-3" style={{ pointerEvents: "none" }}>
            <div className="flex items-start gap-3">
              <Avatar className="h-12 w-12 overflow-hidden ring-2 ring-primary-100 shadow-sm">
                <AvatarImage
                  src={user?.image ?? undefined}
                  alt={user?.name ?? "User"}
                  className="rounded-full h-full w-full object-cover"
                />
                <AvatarFallback
                  className={cn(
                    "rounded-full flex items-center justify-center font-bold bg-gradient-to-br from-primary-500 to-primary-700 text-white",
                    "h-full w-full text-xl"
                  )}
                >
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 pt-1">
                <p className="truncate text-base font-semibold text-neutral-900">
                  {user?.name}
                </p>
                <p className="truncate text-sm text-neutral-500 mt-0.5">{user?.email}</p>
                <div className="mt-2 flex items-center gap-2">
                  <RoleBadge role={user?.role || "user"} sellerStatus={user?.sellerStatus as string | undefined} />
                </div>
              </div>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="my-2 border-neutral-200/50" />

          {/* Navigation Items */}
          <div className="space-y-1" role="menu">
            {canAccessAdminDashboard && (
              <MenuLink
                href="/dashboard/admin"
                icon={
                  <Crown
                    className="h-4.5 w-4.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                badge="Admin"
                badgeVariant="premium"
              >
                Admin Dashboard
              </MenuLink>
            )}

            {canAccessSellerDashboard && (
              <>
                <MenuLink
                  href="/dashboard/seller"
                  icon={
                    <Store
                      className="h-4.5 w-4.5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  }
                  badge="Seller"
                  badgeVariant="premium"
                >
                  Seller Dashboard
                </MenuLink>
                <MenuLink
                  href="/dashboard/seller/listings"
                  icon={
                    <Package
                      className="h-4.5 w-4.5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  }
                >
                  My Listings
                </MenuLink>
              </>
            )}

            {!canAccessSellerDashboard && user?.role === "seller" && (
              <MenuLink
                href="/dashboard/user"
                icon={
                  <LayoutDashboard
                    className="h-4.5 w-4.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                }
                badge="Pending"
                badgeVariant="pending"
              >
                Dashboard (Seller Pending)
              </MenuLink>
            )}

            <MenuLink
              href="/dashboard/user/orders"
              icon={
                <Package className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              }
            >
              My Orders
            </MenuLink>
            <MenuLink
              href="/dashboard/user/profile"
              icon={
                <Settings className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              }
            >
              Profile Settings
            </MenuLink>
          </div>

          <DropdownMenuSeparator className="my-2 border-neutral-200/50" />

          {/* Logout */}
          <DropdownMenuItem
            className={cn(
              "rounded-md px-3 py-2.5 text-sm text-error-600 hover:bg-error-50",
              "focus:bg-error-50 focus:text-error-700 transition-colors",
              "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95",
              "data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95"
            )}
            onClick={handleLogout}
          >
            <motion.div
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="flex w-full items-center gap-3"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-error-50 text-error-600 transition-colors group-hover:bg-error-100">
                <LogOut className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="font-medium">Logout</span>
            </motion.div>
          </DropdownMenuItem>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}