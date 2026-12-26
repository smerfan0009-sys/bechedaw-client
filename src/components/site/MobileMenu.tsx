"use client";

import {
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  AnimatePresence,
  motion,
  type Variants,
} from "motion/react";

import { useTheme } from "next-themes";

import {
  X,
  LayoutDashboard,
  Store,
  Package as PackageIcon,
  Settings,
  LogOut,
  LogIn,
  User,
  ChevronRight,
  ShoppingBag,
  CreditCard,
  Heart,
  Tags,
  Check,
  Plus,
  Star,
  Sun,
  Moon,
} from "lucide-react";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";

import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { authClient, type AuthUser } from "@/lib/auth-client";
import { Logo } from "./Logo";

import { useRouter, usePathname } from "next/navigation";

const emptySubscribe = () => () => { };

const SERVER_YEAR = 2026;

function getCurrentYearSnapshot() {
  return new Date().getFullYear();
}

function getServerYearSnapshot() {
  return SERVER_YEAR;
}

function useCurrentYear() {
  return useSyncExternalStore(
    emptySubscribe,
    getCurrentYearSnapshot,
    getServerYearSnapshot,
  );
}

/**
 * Prevents theme-dependent markup from rendering differently
 * between the server and initial client hydration.
 */
function useHasHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string | null;
  isAuthenticated: boolean;
  isAuthPending?: boolean;
  user?: AuthUser | null;
  canAccessSellerDashboard: boolean;
  canAccessAdminDashboard: boolean;
}

interface UserMenuLinkProps {
  href: string;
  icon: ReactNode;
  isActive?: boolean;
  index: number;
  onClick: () => void;
  badge?: ReactNode;
  children: ReactNode;
}

/* Animation variants */

const sheetVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.06,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -10,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.25,
      ease: "easeOut",
    },
  },
};

const sectionVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
};

const userVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
};

/* Mobile theme toggle */

function MobileThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const mounted = useHasHydrated();

  const isDark = resolvedTheme === "dark";

  const buttonLabel = !mounted
    ? "Change color theme"
    : isDark
      ? "Switch to light mode"
      : "Switch to dark mode";

  return (
    <motion.button
      type="button"
      disabled={!mounted}
      onClick={() => {
        if (mounted) {
          setTheme(isDark ? "light" : "dark");
        }
      }}
      whileHover={mounted ? { scale: 1.05 } : undefined}
      whileTap={mounted ? { scale: 0.95 } : undefined}
      aria-label={buttonLabel}
      title={buttonLabel}
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center",
        "overflow-hidden rounded-xl border border-border/80",
        "bg-card/80 text-foreground shadow-sm backdrop-blur-xl",
        "transition-colors duration-200",
        "hover:border-primary/40 hover:bg-primary/5",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:cursor-default disabled:opacity-70",
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={!mounted ? "loading" : isDark ? "dark" : "light"}
          initial={{
            opacity: 0,
            rotate: -90,
            scale: 0.6,
          }}
          animate={{
            opacity: 1,
            rotate: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            rotate: 90,
            scale: 0.6,
          }}
          transition={{
            duration: 0.2,
            ease: "easeOut",
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {mounted && isDark ? (
            <Moon
              className="size-[18px] text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Sun
              className="size-[18px] text-amber-500"
              aria-hidden="true"
            />
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* Reusable dashboard/account menu link */

function UserMenuLink({
  href,
  icon,
  isActive = false,
  index,
  onClick,
  badge,
  children,
}: UserMenuLinkProps) {
  return (
    <motion.li
      custom={index}
      variants={itemVariants}
    >
      <Link
        href={href}
        onClick={onClick}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-2.5",
          "border text-sm font-medium transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive
            ? "border-primary/20 bg-primary/10 text-primary"
            : "border-transparent text-foreground hover:border-border hover:bg-muted/70",
        )}
      >
        {isActive && (
          <motion.span
            layoutId="mobile-user-menu-active-indicator"
            className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-primary"
            transition={{
              duration: 0.25,
              ease: "easeOut",
            }}
            aria-hidden="true"
          />
        )}

        <span
          className={cn(
            "flex size-5 shrink-0 items-center justify-center transition-colors",
            isActive
              ? "text-primary"
              : "text-muted-foreground group-hover:text-primary",
          )}
          aria-hidden="true"
        >
          {icon}
        </span>

        <span className="flex-1">{children}</span>

        {badge}

        <ChevronRight
          className={cn(
            "size-4 transition-all group-hover:translate-x-0.5",
            isActive
              ? "text-primary"
              : "text-muted-foreground/60 group-hover:text-primary",
          )}
          aria-hidden="true"
        />
      </Link>
    </motion.li>
  );
}

/* Seller status badge */

function SellerStatusBadge({
  status,
}: {
  status: string;
}) {
  const variants = {
    approved:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    pending:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    rejected:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    none: "border-border bg-muted text-muted-foreground",
  } as const;

  const labels = {
    approved: "Active Seller",
    pending: "Pending Review",
    rejected: "Rejected",
    none: "Buyer Account",
  } as const;

  const key = status as keyof typeof labels;

  return (
    <span
      className={cn(
        "mt-1 inline-flex items-center rounded-full border",
        "px-2 py-0.5 text-xs font-medium",
        variants[key] || variants.none,
      )}
    >
      {labels[key] || labels.none}
    </span>
  );
}

/* Main mobile menu */

export function MobileMenu({
  isOpen,
  onClose,
  currentPath,
  isAuthenticated,
  isAuthPending = false,
  user,
  canAccessSellerDashboard,
  canAccessAdminDashboard,
}: MobileMenuProps) {
  const router = useRouter();
  const pathname = usePathname();

  const activePath = pathname || currentPath;
  const currentYear = useCurrentYear();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const exactOnlyRoutes = new Set([
    "/",
    "/dashboard/user",
    "/dashboard/seller",
    "/dashboard/admin",
    "/dashboard/seller/listings",
  ]);

  const checkIsActive = (href: string) => {
    if (!activePath) {
      return false;
    }

    if (activePath === href) {
      return true;
    }

    if (exactOnlyRoutes.has(href)) {
      return false;
    }

    return activePath.startsWith(`${href}/`);
  };

  const handleNavClick = () => {
    onClose();
  };

  const handleSignOut = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      const result = await authClient.signOut();

      if (result?.error) {
        toast.fromApiError(result.error, {
          fallback: "Couldn't sign you out. Please try again.",
        });

        return;
      }

      toast.success("Signed out successfully.");

      onClose();

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);

      toast.error("Couldn't sign you out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isAdmin =
    canAccessAdminDashboard || user?.role === "admin";

  const isSeller = canAccessSellerDashboard;

  const profileHref = isSeller
    ? "/dashboard/seller/profile"
    : "/dashboard/user/profile";

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <SheetContent
        id="mobile-menu"
        side="right"
        className={cn(
          "isolate w-full overflow-y-auto p-0 sm:max-w-sm",
          "border-l border-border/70",
          "bg-background/95 text-foreground backdrop-blur-2xl",
          "shadow-2xl shadow-black/10",
        )}
      >
        {/* Top accent */}
        <div
          className="pointer-events-none sticky inset-x-0 top-0 z-20 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent"
          aria-hidden="true"
        />

        {/* Menu header */}
        <div className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur-2xl">
          <Link
            href="/"
            onClick={handleNavClick}
            className="flex items-center"
            aria-label="Bechedaw Home"
          >
            <Logo variant="full" size="lg" />
          </Link>

          {/* Theme and close actions */}
          <div className="flex items-center gap-2">
            <MobileThemeToggle />

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className={cn(
                "flex size-10 items-center justify-center rounded-xl",
                "border border-border bg-card/80 text-muted-foreground",
                "transition-colors hover:border-primary/40",
                "hover:bg-primary/5 hover:text-primary",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
              aria-label="Close menu"
            >
              <X
                className="size-5"
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </div>

        <motion.div
          initial="hidden"
          animate={isOpen ? "visible" : "hidden"}
          variants={sheetVariants}
          className="space-y-6 p-4"
        >
          {/* User profile */}
          {isAuthenticated && user && (
            <motion.div variants={userVariants}>
              <div className="flex items-center gap-3.5 rounded-2xl border border-border/70 bg-card/75 p-3.5 shadow-sm backdrop-blur-xl">
                {/* Decorative avatar */}
                <div
                  className={cn(
                    "relative flex size-11 shrink-0 items-center justify-center",
                    "overflow-hidden rounded-xl border border-primary/15",
                    "bg-primary/10",
                  )}
                  aria-hidden="true"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  ) : (
                    <User
                      className="size-5 text-primary"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.name || "User"}
                  </p>

                  <p className="truncate text-xs text-muted-foreground">
                    @
                    {user.name?.toLowerCase().replace(/\s+/g, "") ||
                      user.email?.split("@")[0] ||
                      "user"}
                  </p>

                  <SellerStatusBadge
                    status={user.sellerStatus || "none"}
                  />
                </div>

                {user.emailVerified && (
                  <span
                    className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    aria-label="Verified email"
                    title="Verified email"
                  >
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                )}
              </div>
            </motion.div>
          )}

          {/* Authentication loading */}
          {isAuthPending && (
            <motion.div variants={userVariants}>
              <Skeleton className="h-16 w-full rounded-2xl" />
            </motion.div>
          )}

          {/* Authenticated user sections */}
          {isAuthenticated && user && (
            <motion.div
              variants={userVariants}
              className="space-y-5"
            >
              {/* Seller and buyer workspace */}
              {!isAdmin && (
                <motion.nav
                  variants={sectionVariants}
                  aria-label="Workspace menu"
                >
                  <h3 className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Workspace
                  </h3>

                  <motion.ul
                    variants={sheetVariants}
                    className="space-y-1"
                    role="list"
                  >
                    {isSeller ? (
                      <>
                        <UserMenuLink
                          href="/dashboard/seller"
                          icon={
                            <LayoutDashboard className="size-5" />
                          }
                          isActive={checkIsActive(
                            "/dashboard/seller",
                          )}
                          index={0}
                          onClick={handleNavClick}
                        >
                          Seller Overview
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/seller/listings"
                          icon={<PackageIcon className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/seller/listings",
                          )}
                          index={1}
                          onClick={handleNavClick}
                        >
                          My Listings
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/seller/listings/create"
                          icon={<Plus className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/seller/listings/create",
                          )}
                          index={2}
                          onClick={handleNavClick}
                        >
                          Create Listing
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/seller/sales"
                          icon={<ShoppingBag className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/seller/sales",
                          )}
                          index={3}
                          onClick={handleNavClick}
                        >
                          My Sales
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/seller/purchases"
                          icon={<ShoppingBag className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/seller/purchases",
                          )}
                          index={4}
                          onClick={handleNavClick}
                        >
                          My Purchases
                        </UserMenuLink>
                      </>
                    ) : (
                      <>
                        <UserMenuLink
                          href="/dashboard/user"
                          icon={
                            <LayoutDashboard className="size-5" />
                          }
                          isActive={checkIsActive(
                            "/dashboard/user",
                          )}
                          index={0}
                          onClick={handleNavClick}
                        >
                          {user.role === "seller"
                            ? "Overview (Pending)"
                            : "Overview"}
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/user/orders"
                          icon={<PackageIcon className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/user/orders",
                          )}
                          index={1}
                          onClick={handleNavClick}
                        >
                          My Orders
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/user/wishlist"
                          icon={<Heart className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/user/wishlist",
                          )}
                          index={2}
                          onClick={handleNavClick}
                        >
                          Wishlist
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/user/reviews"
                          icon={<Star className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/user/reviews",
                          )}
                          index={3}
                          onClick={handleNavClick}
                        >
                          My Reviews
                        </UserMenuLink>
                      </>
                    )}
                  </motion.ul>
                </motion.nav>
              )}

              {/* Account section */}
              {!isAdmin && (
                <motion.nav
                  variants={sectionVariants}
                  aria-label="Account menu"
                >
                  <h3 className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Account
                  </h3>

                  <motion.ul
                    variants={sheetVariants}
                    className="space-y-1"
                    role="list"
                  >
                    {!isSeller && (
                      <>
                        <UserMenuLink
                          href="/dashboard/user/payments"
                          icon={<CreditCard className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/user/payments",
                          )}
                          index={0}
                          onClick={handleNavClick}
                        >
                          Payments
                        </UserMenuLink>

                        <UserMenuLink
                          href="/dashboard/user/become-seller"
                          icon={<Store className="size-5" />}
                          isActive={checkIsActive(
                            "/dashboard/user/become-seller",
                          )}
                          index={1}
                          onClick={handleNavClick}
                        >
                          Become a Seller
                        </UserMenuLink>
                      </>
                    )}

                    <UserMenuLink
                      href={profileHref}
                      icon={<Settings className="size-5" />}
                      isActive={checkIsActive(profileHref)}
                      index={2}
                      onClick={handleNavClick}
                    >
                      Profile Settings
                    </UserMenuLink>
                  </motion.ul>
                </motion.nav>
              )}

              {/* Admin navigation */}
              {isAdmin && (
                <motion.nav
                  variants={sectionVariants}
                  aria-label="Admin menu"
                >
                  <h3 className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Administration
                  </h3>

                  <motion.ul
                    variants={sheetVariants}
                    className="space-y-1"
                    role="list"
                  >
                    <UserMenuLink
                      href="/dashboard/admin"
                      icon={<LayoutDashboard className="size-5" />}
                      isActive={checkIsActive("/dashboard/admin")}
                      index={0}
                      onClick={handleNavClick}
                    >
                      Overview
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/users"
                      icon={<User className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/users",
                      )}
                      index={1}
                      onClick={handleNavClick}
                    >
                      Users
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/sellers"
                      icon={<Store className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/sellers",
                      )}
                      index={2}
                      onClick={handleNavClick}
                    >
                      Sellers
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/listings"
                      icon={<PackageIcon className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/listings",
                      )}
                      index={3}
                      onClick={handleNavClick}
                    >
                      Listings
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/categories"
                      icon={<Tags className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/categories",
                      )}
                      index={4}
                      onClick={handleNavClick}
                    >
                      Categories
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/orders"
                      icon={<ShoppingBag className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/orders",
                      )}
                      index={5}
                      onClick={handleNavClick}
                    >
                      Orders
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/transactions"
                      icon={<CreditCard className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/transactions",
                      )}
                      index={6}
                      onClick={handleNavClick}
                    >
                      Transactions
                    </UserMenuLink>

                    <UserMenuLink
                      href="/dashboard/admin/reviews"
                      icon={<Star className="size-5" />}
                      isActive={checkIsActive(
                        "/dashboard/admin/reviews",
                      )}
                      index={7}
                      onClick={handleNavClick}
                    >
                      Reviews
                    </UserMenuLink>
                  </motion.ul>
                </motion.nav>
              )}

              {/* Sign out */}
              <motion.div variants={sectionVariants}>
                <motion.button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleSignOut}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl",
                    "border border-destructive/20 bg-destructive/5",
                    "px-3.5 py-3 text-sm font-medium text-destructive",
                    "transition-colors hover:bg-destructive/10",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40",
                    isLoggingOut && "pointer-events-none opacity-60",
                  )}
                >
                  <LogOut
                    className="size-5"
                    aria-hidden="true"
                  />

                  <span>
                    {isLoggingOut ? "Signing out..." : "Sign out"}
                  </span>
                </motion.button>
              </motion.div>
            </motion.div>
          )}

          {/* Guest actions */}
          {!isAuthenticated && !isAuthPending && (
            <motion.div variants={userVariants}>
              <div className="space-y-2.5">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onClose();
                    router.push("/login");
                  }}
                  className={cn(
                    "flex w-full items-center justify-center gap-2.5",
                    "rounded-xl bg-primary px-4 py-3",
                    "text-sm font-semibold text-primary-foreground",
                    "shadow-md shadow-primary/15 transition-all",
                    "hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <LogIn
                    className="size-4"
                    aria-hidden="true"
                  />

                  <span>Sign in</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onClose();
                    router.push("/register");
                  }}
                  className={cn(
                    "flex w-full items-center justify-center gap-2.5",
                    "rounded-xl border border-border bg-card/80 px-4 py-3",
                    "text-sm font-semibold text-foreground",
                    "transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <User
                    className="size-4"
                    aria-hidden="true"
                  />

                  <span>Create account</span>
                </motion.button>
              </div>

              <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
                By continuing, you agree to our{" "}
                <Link
                  href="/terms"
                  onClick={handleNavClick}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  onClick={handleNavClick}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Privacy Policy
                </Link>
              </p>
            </motion.div>
          )}

          {/* Authentication skeleton */}
          {isAuthPending && (
            <motion.div
              variants={userVariants}
              className="space-y-3"
            >
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </motion.div>
          )}
        </motion.div>

        {/* Footer */}
        <div className="border-t border-border/70 bg-card/60 p-4 backdrop-blur-xl">
          <p className="text-center text-xs text-muted-foreground">
            © {currentYear} Bechedaw, Inc. All rights reserved.
          </p>

          <div className="mt-2.5 flex items-center justify-center gap-3">
            <Link
              href="/privacy"
              onClick={handleNavClick}
              className="text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              Privacy
            </Link>

            <span
              className="text-muted-foreground/40"
              aria-hidden="true"
            >
              ·
            </span>

            <Link
              href="/terms"
              onClick={handleNavClick}
              className="text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              Terms
            </Link>

            <span
              className="text-muted-foreground/40"
              aria-hidden="true"
            >
              ·
            </span>

            <Link
              href="/cookies"
              onClick={handleNavClick}
              className="text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              Cookies
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}