"use client";

import {
  Suspense,
  useCallback,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type MouseEvent,
} from "react";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Menu,
  X,
  Sun,
  Moon,
  Home,
  ShoppingBag,
  Tags,
  Info,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

import { Logo } from "./Logo";
import { SearchBar } from "./SearchBar";
import { MobileMenu } from "./MobileMenu";
import { UserMenu } from "./UserMenu";
import { NotificationBell } from "@/components/site/NotificationBell";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/#categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const MOBILE_NAV_LINKS = [
  {
    href: "/",
    label: "Home",
    icon: Home,
  },
  {
    href: "/listings",
    label: "Browse",
    icon: ShoppingBag,
  },
  {
    href: "/#categories",
    label: "Categories",
    icon: Tags,
  },
  {
    href: "/about",
    label: "About",
    icon: Info,
  },
  {
    href: "/contact",
    label: "Contact",
    icon: Mail,
  },
] as const;

const DESKTOP_QUERY = "(min-width: 768px)";
const HASH_CHANGE_EVENT = "bechedaw:hashchange";

function subscribeNoop() {
  return () => { };
}

/**
 * Returns false during SSR and the first hydration render.
 * Returns true after hydration completes.
 */
function useHasHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

/* Desktop viewport subscription */

function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);

  media.addEventListener("change", onChange);

  return () => {
    media.removeEventListener("change", onChange);
  };
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getDesktopServerSnapshot() {
  return false;
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );
}

/* Scroll subscription */

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, {
    passive: true,
  });

  return () => {
    window.removeEventListener("scroll", onChange);
  };
}

function getScrollSnapshot() {
  return window.scrollY > 10;
}

function getScrollServerSnapshot() {
  return false;
}

function useIsScrolled() {
  return useSyncExternalStore(
    subscribeScroll,
    getScrollSnapshot,
    getScrollServerSnapshot,
  );
}

/* URL hash subscription */

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener(HASH_CHANGE_EVENT, onChange);

  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(HASH_CHANGE_EVENT, onChange);
  };
}

function getHashSnapshot() {
  return window.location.hash;
}

function getServerHashSnapshot() {
  return "";
}

function notifyHashChange() {
  window.dispatchEvent(new Event(HASH_CHANGE_EVENT));
}

type MobileMenuRouteProps = Omit<
  ComponentProps<typeof MobileMenu>,
  "currentPath"
>;

/* Theme toggle */

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasHydrated();

  // Keep the server and initial client markup identical.
  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="icon"
        className="size-10 shrink-0 rounded-xl border-border"
        aria-label="Change color theme"
        disabled
      >
        <Sun className="size-4" aria-hidden="true" />
      </Button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="relative size-10 shrink-0 overflow-hidden rounded-xl border-border bg-card text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-accent"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {isDark ? (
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
    </Button>
  );
}

/* Desktop navigation links */

function NavLinkList({
  currentPath,
}: {
  currentPath: string | null;
}) {
  const currentHash = useSyncExternalStore(
    subscribeHash,
    getHashSnapshot,
    getServerHashSnapshot,
  );

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (href === "/#categories" && currentPath === "/") {
      const target = document.getElementById("categories");

      if (target) {
        event.preventDefault();

        if (window.location.hash !== "#categories") {
          window.history.pushState(null, "", "/#categories");
          notifyHashChange();
        }

        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }

    if (
      href === "/" &&
      currentPath === "/" &&
      currentHash === "#categories"
    ) {
      event.preventDefault();

      window.history.pushState(null, "", "/");
      notifyHashChange();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="flex items-center gap-1">
      {NAV_LINKS.map((link, index) => {
        const isActive =
          link.href === "/"
            ? currentPath === "/" && currentHash !== "#categories"
            : link.href === "/#categories"
              ? currentPath === "/" && currentHash === "#categories"
              : currentPath === link.href ||
              Boolean(currentPath?.startsWith(`${link.href}/`));

        return (
          <motion.div
            key={link.href}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.05 * index,
              duration: 0.3,
              ease: "easeOut",
            }}
          >
            <Link
              href={link.href}
              onClick={(event) => handleLinkClick(event, link.href)}
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {link.label}

              {isActive && (
                <motion.div
                  layoutId="navbar-active-indicator"
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary"
                />
              )}
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

function CurrentPathNavLinks() {
  const pathname = usePathname();

  return <NavLinkList currentPath={pathname} />;
}

/* Fixed mobile bottom navigation */

function MobileBottomNavigation() {
  const pathname = usePathname();

  const currentHash = useSyncExternalStore(
    subscribeHash,
    getHashSnapshot,
    getServerHashSnapshot,
  );

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (href === "/#categories" && pathname === "/") {
      const target = document.getElementById("categories");

      if (target) {
        event.preventDefault();

        if (window.location.hash !== "#categories") {
          window.history.pushState(null, "", "/#categories");
          notifyHashChange();
        }

        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }

    if (
      href === "/" &&
      pathname === "/" &&
      currentHash === "#categories"
    ) {
      event.preventDefault();

      window.history.pushState(null, "", "/");
      notifyHashChange();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        duration: 0.35,
        ease: "easeOut",
      }}
      aria-label="Mobile bottom navigation"
      data-mobile-bottom-nav
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 md:hidden",
        "border-t border-border/70",
        "bg-background/90 backdrop-blur-2xl",
        "supports-[backdrop-filter]:bg-background/75",
        "shadow-[0_-8px_30px_-18px_rgba(0,0,0,0.25)]",
      )}
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="grid h-16 grid-cols-5">
        {MOBILE_NAV_LINKS.map((link) => {
          const Icon = link.icon;

          const isActive =
            link.href === "/"
              ? pathname === "/" && currentHash !== "#categories"
              : link.href === "/#categories"
                ? pathname === "/" && currentHash === "#categories"
                : pathname === link.href ||
                Boolean(pathname?.startsWith(`${link.href}/`));

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={(event) => handleLinkClick(event, link.href)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center",
                "gap-1 px-1 py-2",
                "transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-bottom-nav-indicator"
                  className="absolute inset-x-5 top-0 h-0.5 rounded-b-full bg-primary"
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  aria-hidden="true"
                />
              )}

              <Icon
                className={cn(
                  "size-[19px] shrink-0 transition-transform duration-200",
                  isActive && "scale-110",
                )}
                strokeWidth={isActive ? 2.4 : 1.8}
                aria-hidden="true"
              />

              <span
                className={cn(
                  "max-w-full truncate text-[10px] leading-none",
                  isActive ? "font-semibold" : "font-medium",
                )}
              >
                {link.label}
              </span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}

/* Mobile menu route */

function MobileMenuRoute(props: MobileMenuRouteProps) {
  const pathname = usePathname();

  return <MobileMenu {...props} currentPath={pathname} />;
}

/* Main navbar */

export function Navbar() {
  const router = useRouter();

  const {
    isAuthenticated,
    isPending,
    user,
    canAccessSellerDashboard,
    canAccessAdminDashboard,
  } = useAuth();

  const hasHydrated = useHasHydrated();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isDesktop = useIsDesktop();
  const isScrolled = useIsScrolled();

  const isAuthReady = hasHydrated && !isPending;

  const effectiveIsAuthenticated =
    isAuthReady && isAuthenticated;

  const effectiveUser = isAuthReady ? user : null;

  const effectiveCanAccessSellerDashboard =
    isAuthReady && canAccessSellerDashboard;

  const effectiveCanAccessAdminDashboard =
    isAuthReady && canAccessAdminDashboard;

  const bell = effectiveIsAuthenticated ? (
    <NotificationBell className="size-10 shrink-0 border border-border bg-card" />
  ) : null;

  const handleSearch = useCallback(
    (query: string) => {
      const trimmedQuery = query.trim();

      if (trimmedQuery) {
        router.push(
          `/listings?query=${encodeURIComponent(trimmedQuery)}`,
        );
      }
    },
    [router],
  );

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* Top navbar */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          duration: 0.4,
          ease: "easeOut",
        }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-16 border-b transition-all duration-300",
          "bg-background/95 backdrop-blur-xl",
          isScrolled
            ? "border-border/80 shadow-md shadow-black/[0.03] dark:shadow-black/20"
            : "border-border/60",
        )}
      >
        <nav
          className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8"
          aria-label="Main navigation"
        >
          {/* Logo */}
          <div className="shrink-0">
            <Link
              href="/"
              className="flex items-center"
              aria-label="Bechedaw Home"
            >
              <Logo variant="full" size="lg" />
            </Link>
          </div>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-4 md:flex lg:gap-5">
            <Suspense fallback={<NavLinkList currentPath={null} />}>
              <CurrentPathNavLinks />
            </Suspense>

            <div className="w-48 lg:w-64 xl:w-72">
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search listings..."
              />
            </div>

            <motion.div
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.2,
                duration: 0.3,
              }}
              className="flex items-center gap-2"
            >
              <ThemeToggle />

              {isDesktop && bell}

              <Suspense fallback={null}>
                <UserMenu
                  isAuthenticated={effectiveIsAuthenticated}
                  isAuthPending={!isAuthReady}
                />
              </Suspense>
            </motion.div>
          </div>

          {/* Mobile header actions */}
          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 md:hidden">
            <SearchBar
              placeholder="Search..."
              onSearch={handleSearch}
              className="min-w-0 flex-1"
            />

            <ThemeToggle />

            {!isDesktop && bell}

            {/* Hamburger button */}
            <Button
              id="mobile-menu-trigger"
              variant="outline"
              size="icon"
              className="size-10 shrink-0 rounded-xl border-border bg-card text-foreground hover:bg-accent"
              onClick={() => {
                setIsMobileMenuOpen((previous) => !previous);
              }}
              aria-label={
                isMobileMenuOpen ? "Close menu" : "Open menu"
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isMobileMenuOpen ? "close" : "menu"}
                  initial={{
                    opacity: 0,
                    rotate: -45,
                    scale: 0.7,
                  }}
                  animate={{
                    opacity: 1,
                    rotate: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    rotate: 45,
                    scale: 0.7,
                  }}
                  transition={{ duration: 0.15 }}
                >
                  {isMobileMenuOpen ? (
                    <X className="size-5" aria-hidden="true" />
                  ) : (
                    <Menu className="size-5" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>

          {/* Hamburger sheet */}
          <Suspense fallback={null}>
            <MobileMenuRoute
              isOpen={isMobileMenuOpen}
              onClose={closeMobileMenu}
              isAuthenticated={effectiveIsAuthenticated}
              isAuthPending={!isAuthReady}
              user={effectiveUser}
              canAccessSellerDashboard={
                effectiveCanAccessSellerDashboard
              }
              canAccessAdminDashboard={
                effectiveCanAccessAdminDashboard
              }
            />
          </Suspense>
        </nav>
      </motion.header>

      {/* Fixed mobile bottom navigation */}
      <Suspense fallback={null}>
        <MobileBottomNavigation />
      </Suspense>
    </MotionConfig>
  );
}