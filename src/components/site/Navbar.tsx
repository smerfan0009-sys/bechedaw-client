"use client";

import {
  Suspense,
  useEffect,
  useCallback,
  useState,
  type ComponentProps,
} from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { SearchBar } from "./SearchBar";
import { MobileMenu } from "./MobileMenu";
import { UserMenu } from "./UserMenu";
import { useAuth } from "@/hooks/useAuth";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

type MobileMenuRouteProps = Omit<
  ComponentProps<typeof MobileMenu>,
  "currentPath"
>;

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    () => () => { },
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="icon"
        className="size-10 rounded-xl border-border bg-card"
        aria-label="Change color theme"
        disabled
      >
        <Sun className="size-4" />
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
      className="relative size-10 overflow-hidden rounded-xl border-border bg-card text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-accent"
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
            <Moon className="size-[18px] text-emerald-400" />
          ) : (
            <Sun className="size-[18px] text-amber-500" />
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}

function NavLinkList({ currentPath }: { currentPath: string | null }) {
  return (
    <div className="flex items-center gap-1">
      {NAV_LINKS.map((link, index) => {
        const isActive =
          currentPath === link.href ||
          (link.href !== "/" && currentPath?.startsWith(`${link.href}/`));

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
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {link.label}

              {isActive && (
                <motion.div
                  layoutId="navbar-active-indicator"
                  transition={{ duration: 0.25, ease: "easeOut" }}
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

function MobileMenuRoute(props: MobileMenuRouteProps) {
  const pathname = usePathname();
  return <MobileMenu {...props} currentPath={pathname} />;
}

export function Navbar() {
  const router = useRouter();

  const {
    isAuthenticated,
    isPending,
    user,
    canAccessSellerDashboard,
    canAccessAdminDashboard,
  } = useAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleScroll = useCallback(() => {
    setIsScrolled(window.scrollY > 10);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [handleScroll]);

  const handleSearch = useCallback(
    (query: string) => {
      if (query.trim()) {
        router.push(`/listings?q=${encodeURIComponent(query.trim())}`);
      }
    },
    [router]
  );

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 min-h-16 border-b transition-all duration-300 lg:h-16",
          "bg-background/95 backdrop-blur-xl",
          isScrolled
            ? "border-border/80 shadow-md shadow-black/[0.03] dark:shadow-black/20"
            : "border-border/60"
        )}
      >
        <nav
          className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 lg:h-full lg:px-8 lg:py-0"
          aria-label="Main navigation"
        >
          <div className="flex h-11 items-center justify-between gap-4 lg:h-full">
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

            {/* Desktop Navigation */}
            <div className="hidden items-center gap-5 md:flex">
              <Suspense fallback={<NavLinkList currentPath={null} />}>
                <CurrentPathNavLinks />
              </Suspense>

              {/* Search */}
              <div className="hidden w-64 lg:block xl:w-72">
                <SearchBar
                  onSearch={handleSearch}
                  placeholder="Search listings..."
                />
              </div>

              {/* Theme + Authentication */}
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                className="flex items-center gap-2"
              >
                <ThemeToggle />
                <UserMenu />
              </motion.div>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />

              <Button
                variant="outline"
                size="icon"
                className="size-10 rounded-xl border-border bg-card text-foreground hover:bg-accent"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isMobileMenuOpen ? "close" : "menu"}
                    initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                  >
                    {isMobileMenuOpen ? (
                      <X className="size-5" />
                    ) : (
                      <Menu className="size-5" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </Button>
            </div>
          </div>

          {/* Mobile Search (outside fixed height lock) */}
          <div className="mt-2.5 border-t border-border/70 pt-2.5 lg:hidden">
            <SearchBar
              onSearch={handleSearch}
              placeholder="Search listings..."
            />
          </div>

          {/* Mobile Menu */}
          <Suspense fallback={null}>
            <MobileMenuRoute
              isOpen={isMobileMenuOpen}
              onClose={() => setIsMobileMenuOpen(false)}
              navLinks={NAV_LINKS}
              isAuthenticated={isAuthenticated}
              isAuthPending={isPending}
              user={user}
              canAccessSellerDashboard={canAccessSellerDashboard}
              canAccessAdminDashboard={canAccessAdminDashboard}
            />
          </Suspense>
        </nav>
      </motion.header>
    </MotionConfig>
  );
}
