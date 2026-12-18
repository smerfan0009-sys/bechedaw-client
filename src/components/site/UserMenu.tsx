"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  Store,
  Package,
  Settings,
  LogOut,
  ChevronDown,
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
}

function MenuLink({ href, icon, children }: MenuLinkProps) {
  return (
    <DropdownMenuItem
      render={<Link href={href} />}
      className="rounded-md px-3 py-2 text-sm"
    >
      <motion.div
        whileHover={{ x: 4 }}
        transition={{ duration: 0.15 }}
        className="flex w-full items-center gap-3"
      >
        {icon}
        <span className="flex-1 text-neutral-700">{children}</span>
      </motion.div>
    </DropdownMenuItem>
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

  if (isPending) {
    return (
      <Skeleton className="h-9 w-28 rounded-md" aria-label="Loading account" />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/login" />}
        >
          Login
        </Button>
        <Button
          size="sm"
          nativeButton={false}
          render={<Link href="/register" />}
        >
          Register
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="relative h-9 w-9 rounded-full p-0 transition-colors hover:bg-neutral-100"
            aria-label="User menu"
          />
        }
      >
        <Avatar className="h-9 w-9">
          <AvatarImage
            src={user?.image ?? undefined}
            alt={user?.name ?? "User"}
            className="rounded-full"
          />
          <AvatarFallback className="bg-primary-100 text-primary-600 font-medium">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
        <ChevronDown
          className="absolute right-1 bottom-1 h-3 w-3 text-neutral-400"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-64 min-w-[256px] p-2"
        sideOffset={8}
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <DropdownMenuLabel className="p-2">
            <div className="flex flex-col space-y-1">
              <p className="truncate text-sm font-medium text-neutral-900">
                {user?.name}
              </p>
              <p className="truncate text-xs text-neutral-500">{user?.email}</p>
              <Badge variant="secondary" className="text-xs capitalize w-fit">
                {user?.role}
                {user?.role === "seller" &&
                  user?.sellerStatus &&
                  ` (${user.sellerStatus})`}
              </Badge>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="my-1" />

          {canAccessAdminDashboard && (
            <MenuLink
              href="/dashboard/admin"
              icon={
                <LayoutDashboard
                  className="h-4 w-4 text-neutral-500"
                  strokeWidth={2}
                />
              }
            >
              Admin Dashboard
            </MenuLink>
          )}

          {canAccessSellerDashboard && (
            <>
              <MenuLink
                href="/dashboard/seller"
                icon={
                  <Store className="h-4 w-4 text-neutral-500" strokeWidth={2} />
                }
              >
                Seller Dashboard
              </MenuLink>
              <MenuLink
                href="/dashboard/seller/listings"
                icon={
                  <Package
                    className="h-4 w-4 text-neutral-500"
                    strokeWidth={2}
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
                  className="h-4 w-4 text-neutral-500"
                  strokeWidth={2}
                />
              }
            >
              Dashboard (Seller Pending)
            </MenuLink>
          )}

          <MenuLink
            href="/dashboard/user/orders"
            icon={
              <Package className="h-4 w-4 text-neutral-500" strokeWidth={2} />
            }
          >
            My Orders
          </MenuLink>
          <MenuLink
            href="/dashboard/user/profile"
            icon={
              <Settings className="h-4 w-4 text-neutral-500" strokeWidth={2} />
            }
          >
            Profile Settings
          </MenuLink>

          <DropdownMenuSeparator className="my-1" />

          <DropdownMenuItem
            className={cn(
              "rounded-md px-3 py-2 text-sm text-error-600 hover:bg-error-50",
              "focus:bg-error-50 focus:text-error-700",
            )}
            onClick={handleLogout}
          >
            <motion.div
              whileHover={{ x: 4 }}
              transition={{ duration: 0.15 }}
              className="flex w-full items-center gap-3"
            >
              <LogOut className="h-4 w-4" strokeWidth={2} />
              <span>Logout</span>
            </motion.div>
          </DropdownMenuItem>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
