"use client";

import { motion, type Variants } from "motion/react";
import {
  X,
  LayoutDashboard,
  Store,
  Package as PackageIcon,
  Settings,
  LogOut,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { authClient, type AuthUser } from "@/lib/auth-client";
import { Logo } from "./Logo";
import { SearchBar } from "./SearchBar";
import { useRouter } from "next/navigation";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: readonly { href: string; label: string }[];
  currentPath: string;
  isAuthenticated: boolean;
  isAuthPending?: boolean;
  user?: AuthUser | null;
  canAccessSellerDashboard: boolean;
  canAccessAdminDashboard: boolean;
}

const staggeredContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const staggeredItem: Variants = {
  hidden: { opacity: 0, x: -20 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

export function MobileMenu({
  isOpen,
  onClose,
  navLinks,
  currentPath,
  isAuthenticated,
  isAuthPending = false,
  user,
  canAccessSellerDashboard,
  canAccessAdminDashboard,
}: MobileMenuProps) {
  const router = useRouter();

  const handleSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/listings?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-80 p-0 overflow-y-auto"
      >
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        <SheetDescription className="sr-only">
          Browse Bechedaw and access your account.
        </SheetDescription>

        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-200 p-4">
            <Logo variant="full" size="md" />
            <SheetClose
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="-mr-2"
                  aria-label="Close menu"
                />
              }
            >
              <X className="h-6 w-6" strokeWidth={2} />
            </SheetClose>
          </div>

          {/* Navigation Links */}
          <nav
            className="flex-1 overflow-y-auto px-4 py-4"
            aria-label="Mobile navigation"
          >
            <motion.ul
              variants={staggeredContainer}
              initial="hidden"
              animate="show"
              className="space-y-1"
            >
              {navLinks.map((link) => (
                <motion.li key={link.href} variants={staggeredItem}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium transition-all duration-150",
                      currentPath === link.href
                        ? "bg-primary-50 text-primary-600"
                        : "text-neutral-600 hover:bg-neutral-100 hover:text-primary-600",
                    )}
                    aria-current={
                      currentPath === link.href ? "page" : undefined
                    }
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>

            {/* Auth Section */}
            <motion.div
              variants={staggeredItem}
              className="mt-8 border-t border-neutral-200 pt-6"
            >
              {isAuthPending ? (
                <div className="space-y-3 px-3" aria-label="Loading account">
                  <Skeleton className="h-10 w-full rounded-md" />
                  <Skeleton className="h-10 w-full rounded-md" />
                </div>
              ) : isAuthenticated ? (
                <div className="space-y-3">
                  {/* User Info */}
                  <div className="flex items-center gap-3 px-3 py-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                      {typeof user?.image === "string" &&
                      user.image.length > 0 ? (
                        <Image
                          src={user.image}
                          alt={user.name || "User"}
                          width={40}
                          height={40}
                          unoptimized
                          className="h-10 w-10 rounded-full"
                        />
                      ) : (
                        <span className="text-lg font-medium text-primary-600">
                          {user?.name?.[0]?.toUpperCase() || "U"}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-neutral-900">
                        {user?.name}
                      </p>
                      <p className="truncate text-sm text-neutral-500">
                        {user?.email}
                      </p>
                      <span
                        className={cn(
                          "mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium",
                          user?.role === "seller" &&
                            user?.sellerStatus === "approved"
                            ? "bg-success-100 text-success-700"
                            : user?.role === "seller" &&
                                user?.sellerStatus === "pending"
                              ? "bg-warning-100 text-warning-700"
                              : user?.role === "seller" &&
                                  user?.sellerStatus === "rejected"
                                ? "bg-error-100 text-error-700"
                                : user?.role === "admin"
                                  ? "bg-primary-100 text-primary-700"
                                  : "bg-neutral-100 text-neutral-700",
                        )}
                      >
                        {user?.role}
                        {user?.role === "seller" &&
                          user?.sellerStatus &&
                          ` (${user.sellerStatus})`}
                      </span>
                    </div>
                  </div>

                  {/* Dashboard Links */}
                  <div className="space-y-1 px-3">
                    {canAccessAdminDashboard && (
                      <Link
                        href="/dashboard/admin"
                        onClick={onClose}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600"
                      >
                        <LayoutDashboard className="h-5 w-5" strokeWidth={2} />
                        Admin Dashboard
                      </Link>
                    )}
                    {canAccessSellerDashboard && (
                      <>
                        <Link
                          href="/dashboard/seller"
                          onClick={onClose}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600"
                        >
                          <Store className="h-5 w-5" strokeWidth={2} />
                          Seller Dashboard
                        </Link>
                        <Link
                          href="/dashboard/seller/listings"
                          onClick={onClose}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600"
                        >
                          <PackageIcon className="h-5 w-5" strokeWidth={2} />
                          My Listings
                        </Link>
                      </>
                    )}
                    {!canAccessSellerDashboard && user?.role === "seller" && (
                      <Link
                        href="/dashboard/user"
                        onClick={onClose}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600"
                      >
                        <LayoutDashboard className="h-5 w-5" strokeWidth={2} />
                        Dashboard (Seller Pending)
                      </Link>
                    )}
                    <Link
                      href="/dashboard/user/orders"
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600"
                    >
                      <PackageIcon className="h-5 w-5" strokeWidth={2} />
                      My Orders
                    </Link>
                    <Link
                      href="/dashboard/user/profile"
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-primary-600"
                    >
                      <Settings className="h-5 w-5" strokeWidth={2} />
                      Profile Settings
                    </Link>
                  </div>

                  {/* Logout */}
                  <Button
                    variant="outline"
                    className="w-full justify-start px-3 py-2.5 text-base font-medium text-error-600 hover:bg-error-50 border-error-200"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-5 w-5" strokeWidth={2} />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 px-3">
                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    nativeButton={false}
                    render={<Link href="/login" onClick={onClose} />}
                  >
                    Login
                  </Button>
                  <Button
                    variant="default"
                    className="w-full justify-center"
                    nativeButton={false}
                    render={<Link href="/register" onClick={onClose} />}
                  >
                    Register
                  </Button>
                </div>
              )}
            </motion.div>
          </nav>

          {/* Mobile Search Bar */}
          <div className="border-t border-neutral-200 p-4">
            <SearchBar
              onSearch={handleSearch}
              placeholder="Search listings..."
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
