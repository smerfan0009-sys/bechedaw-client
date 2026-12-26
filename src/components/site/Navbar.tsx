"use client";

import {
  Suspense,
  useCallback,
  useEffect,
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

/* =========================================
   NAVIGATION CONFIGURATION
========================================= */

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

/* Scroll thresholds */
const SCROLL_DIRECTION_THRESHOLD = 12;
const DESKTOP_COMPACT_THRESHOLD = 48;
const MOBILE_NAV_HIDE_THRESHOLD = 80;

/* Navbar dimensions */
const NAVBAR_HEIGHT = 64;
const COMPACT_NAVBAR_HEIGHT = 56;

function subscribeNoop() {
  return () => { };
}

/* =========================================
   HYDRATION
========================================= */

function useHasHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

/* =========================================
   DESKTOP VIEWPORT
========================================= */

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

/* =========================================
   SCROLL DIRECTION
========================================= */

type ScrollDirection = "up" | "down";

type ScrollState = {
  y: number;
  direction: ScrollDirection;
};

/**
 * Tracks scroll direction with a movement threshold.
 *
 * Small scroll fluctuations are ignored to prevent
 * the navbar from repeatedly switching visibility.
 *
 * Updates are published only when:
 * - Scroll direction changes.
 * - A navbar visibility threshold is crossed.
 */
function useScrollState() {
  const [scrollState, setScrollState] = useState<ScrollState>({
    y: 0,
    direction: "up",
  });

  useEffect(() => {
    let previousY = Math.max(window.scrollY, 0);
    let lastPublishedY = previousY;

    let direction: ScrollDirection = "up";
    let accumulatedMovement = 0;

    let animationFrameId = 0;

    const thresholds = [
      12,
      DESKTOP_COMPACT_THRESHOLD,
      MOBILE_NAV_HIDE_THRESHOLD,
    ];

    const handleScroll = () => {
      if (animationFrameId) return;

      animationFrameId = window.requestAnimationFrame(() => {
        const currentY = Math.max(window.scrollY, 0);
        const difference = currentY - previousY;

        previousY = currentY;

        const previousDirection = direction;

        /* Always restore navbar at the top */
        if (currentY <= 12) {
          direction = "up";
          accumulatedMovement = 0;
        } else if (Math.abs(difference) > 0.5) {
          const movementDirection: ScrollDirection =
            difference > 0 ? "down" : "up";

          if (movementDirection === direction) {
            accumulatedMovement = 0;
          } else {
            accumulatedMovement += difference;

            /*
             * Change direction only after enough
             * movement in the opposite direction.
             */
            if (
              Math.abs(accumulatedMovement) >=
              SCROLL_DIRECTION_THRESHOLD
            ) {
              direction = movementDirection;
              accumulatedMovement = 0;
            }
          }
        }

        const directionChanged =
          direction !== previousDirection;

        const crossedVisibilityThreshold = thresholds.some(
          (threshold) => {
            const crossedDown =
              lastPublishedY < threshold &&
              currentY >= threshold;

            const crossedUp =
              lastPublishedY >= threshold &&
              currentY < threshold;

            return crossedDown || crossedUp;
          },
        );

        /*
         * Publish only meaningful changes.
         * This avoids unnecessary component re-renders.
         */
        if (
          directionChanged ||
          crossedVisibilityThreshold
        ) {
          lastPublishedY = currentY;

          setScrollState({
            y: currentY,
            direction,
          });
        }

        animationFrameId = 0;
      });
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return scrollState;
}

/* =========================================
   URL HASH SUBSCRIPTION
========================================= */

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

/**
 * Keeps the active navigation link synchronized
 * with the current URL hash and pathname.
 */
function useCurrentHash(currentPath: string | null) {
  const currentHash = useSyncExternalStore(
    subscribeHash,
    getHashSnapshot,
    getServerHashSnapshot,
  );

  useEffect(() => {
    if (currentPath !== null) {
      notifyHashChange();
    }
  }, [currentPath]);

  return currentHash;
}

type MobileMenuRouteProps = Omit<
  ComponentProps<typeof MobileMenu>,
  "currentPath"
>;

/* =========================================
   THEME TOGGLE
========================================= */

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasHydrated();

  if (!mounted) {
    return (
      <div
        data-navbar-transparent
        className="shrink-0"
      >
        <Button
          variant="outline"
          size="icon"
          className={cn(
            "size-10 shrink-0 rounded-xl",
            "border-border/60 bg-transparent",
            "text-foreground shadow-none",
          )}
          aria-label="Change color theme"
          disabled
        >
          <Sun className="size-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <div
      data-navbar-transparent
      className="shrink-0"
    >
      <Button
        variant="outline"
        size="icon"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
        title={`Switch to ${isDark ? "light" : "dark"} mode`}
        className={cn(
          "relative size-10 shrink-0 overflow-hidden rounded-xl",
          "border-border/60 bg-transparent text-foreground",
          "shadow-none transition-all duration-200",
          "hover:border-primary/40 hover:bg-primary/5",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{
              opacity: 0,
              rotate: -90,
              scale: 0.5,
            }}
            animate={{
              opacity: 1,
              rotate: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              rotate: 90,
              scale: 0.5,
            }}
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
    </div>
  );
}

/* =========================================
   NAVIGATION LINK CLICK HANDLER
========================================= */

function handleNavigationLinkClick(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  currentPath: string | null,
  currentHash: string,
) {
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

      return;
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
}

/* =========================================
   DESKTOP NAVIGATION LINKS
========================================= */

function NavLinkList({
  currentPath,
}: {
  currentPath: string | null;
}) {
  const currentHash = useCurrentHash(currentPath);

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
              onClick={(event) =>
                handleNavigationLinkClick(
                  event,
                  link.href,
                  currentPath,
                  currentHash,
                )
              }
              className={cn(
                "relative whitespace-nowrap rounded-xl px-3 py-2",
                "text-sm font-medium transition-colors duration-200",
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
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1],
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

/* =========================================
   MOBILE BOTTOM NAVIGATION
========================================= */

function MobileBottomNavigation() {
  const pathname = usePathname();
  const currentHash = useCurrentHash(pathname);

  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        y: {
          type: "spring",
          stiffness: 180,
          damping: 26,
        },
        opacity: {
          duration: 0.3,
          ease: "easeOut",
        },
      }}
      aria-label="Mobile bottom navigation"
      data-mobile-bottom-nav
      className={cn(
        "fixed inset-x-3 z-40 mx-auto max-w-md md:hidden",
        "overflow-hidden rounded-2xl border border-border/70",
        "bg-background/85 shadow-xl shadow-black/[0.08]",
        "backdrop-blur-2xl supports-[backdrop-filter]:bg-background/75",
      )}
      style={{
        bottom: "calc(env(safe-area-inset-bottom) + 0.75rem)",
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
              onClick={(event) =>
                handleNavigationLinkClick(
                  event,
                  link.href,
                  pathname,
                  currentHash,
                )
              }
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center",
                "gap-1 px-1 py-2 transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2",
                "focus-visible:ring-inset focus-visible:ring-primary",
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
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1],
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

/* =========================================
   MOBILE MENU ROUTE
========================================= */

function MobileMenuRoute(props: MobileMenuRouteProps) {
  const pathname = usePathname();

  return <MobileMenu {...props} currentPath={pathname} />;
}

/* =========================================
   MAIN NAVBAR
========================================= */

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
  const scrollState = useScrollState();

  const isAuthReady = hasHydrated && !isPending;

  const effectiveIsAuthenticated =
    isAuthReady && isAuthenticated;

  const effectiveUser = isAuthReady ? user : null;

  const effectiveCanAccessSellerDashboard =
    isAuthReady && canAccessSellerDashboard;

  const effectiveCanAccessAdminDashboard =
    isAuthReady && canAccessAdminDashboard;

  /* Desktop compact state */
  const isDesktopCompact =
    isDesktop &&
    scrollState.y > DESKTOP_COMPACT_THRESHOLD &&
    scrollState.direction === "down";

  /* Mobile hide state */
  const isMobileHidden =
    !isDesktop &&
    scrollState.y > MOBILE_NAV_HIDE_THRESHOLD &&
    scrollState.direction === "down";

  const navbarHeight =
    isDesktop && isDesktopCompact
      ? COMPACT_NAVBAR_HEIGHT
      : NAVBAR_HEIGHT;

  const bell = effectiveIsAuthenticated ? (
    <div
      data-navbar-transparent
      className="shrink-0"
    >
      <NotificationBell
        className={cn(
          "size-10 shrink-0 rounded-xl",
          "border border-border/60 bg-transparent",
          "shadow-none",
        )}
      />
    </div>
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
      {/* =====================================
          FLOATING RESPONSIVE TOP NAVBAR
      ====================================== */}

      <motion.header
        initial={{
          y: -40,
          opacity: 0,
        }}
        animate={{
          height: navbarHeight,
          y: isMobileHidden ? "-130%" : "0%",
          opacity: isMobileHidden ? 0 : 1,
        }}
        transition={{
          height: {
            type: "spring",
            stiffness: 240,
            damping: 30,
            mass: 0.8,
          },
          y: {
            type: "spring",
            stiffness: 190,
            damping: 28,
            mass: 0.9,
          },
          opacity: {
            duration: 0.28,
            ease: [0.22, 1, 0.36, 1],
          },
        }}
        aria-hidden={isMobileHidden}
        data-site-navbar
        className={cn(
          "fixed inset-x-3 top-2 z-50 mx-auto",
          "h-16 w-auto max-w-7xl rounded-2xl border",
          "backdrop-blur-2xl",
        )}
        style={{
          height: navbarHeight,
          pointerEvents: isMobileHidden ? "none" : "auto",
          transformOrigin: "top center",
          willChange: "transform, height, opacity",
        }}
      >
        <nav
          className={cn(
            "mx-auto flex h-full items-center justify-between",
            "gap-2 rounded-2xl px-3 sm:gap-4 sm:px-5 lg:px-7",
          )}
          aria-label="Main navigation"
        >
          {/* Logo */}

          <div
            className={cn(
              "shrink-0 origin-left",
              "scale-[0.84] -mr-3",
              "md:mr-0 md:scale-100",
            )}
          >
            <Link
              href="/"
              className="flex items-center"
              aria-label="Bechedaw Home"
            >
              <Logo variant="full" size="lg" />
            </Link>
          </div>

          {/* =================================
              DESKTOP NAVIGATION
          ================================== */}

          <div className="hidden min-w-0 flex-1 items-center justify-end gap-3 md:flex lg:gap-5">
            <Suspense
              fallback={<NavLinkList currentPath={null} />}
            >
              <CurrentPathNavLinks />
            </Suspense>

            {/* Desktop Search */}

            <div
              data-navbar-transparent
              className="w-44 shrink-0 lg:w-56 xl:w-64"
            >
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search listings..."
              />
            </div>

            {/* Desktop Actions */}

            <motion.div
              initial={{
                opacity: 0,
                x: 15,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                delay: 0.2,
                duration: 0.3,
              }}
              className="flex shrink-0 items-center gap-2"
            >
              <ThemeToggle />

              {isDesktop && bell}

              <div
                data-navbar-transparent
                className="shrink-0"
              >
                <Suspense fallback={null}>
                  <UserMenu
                    isAuthenticated={effectiveIsAuthenticated}
                    isAuthPending={!isAuthReady}
                  />
                </Suspense>
              </div>
            </motion.div>
          </div>

          {/* =================================
              MOBILE HEADER ACTIONS
          ================================== */}

          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 md:hidden">
            {/* Mobile Search */}

            <div
              data-navbar-transparent
              className="min-w-0 flex-1"
            >
              <SearchBar
                placeholder="Search..."
                onSearch={handleSearch}
                className="min-w-0 w-full"
              />
            </div>

            {/* Mobile Notification */}

            {!isDesktop && bell}

            {/* Hamburger Button */}

            <Button
              id="mobile-menu-trigger"
              data-navbar-transparent
              variant="outline"
              size="icon"
              className={cn(
                "size-10 shrink-0 rounded-xl",
                "border-border/60 bg-transparent text-foreground",
                "shadow-none hover:bg-primary/5",
              )}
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
                  transition={{
                    duration: 0.18,
                    ease: "easeOut",
                  }}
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

          {/* =================================
              MOBILE MENU SHEET
          ================================== */}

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

      {/* =====================================
          MOBILE BOTTOM NAVIGATION
      ====================================== */}

      <Suspense fallback={null}>
        <MobileBottomNavigation />
      </Suspense>
    </MotionConfig>
  );
}