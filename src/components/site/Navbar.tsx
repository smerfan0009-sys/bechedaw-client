"use client";

import {
  Suspense,
  useEffect,
  useCallback,
  useState,
  type ComponentProps,
} from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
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

type MobileMenuRouteProps = Omit<ComponentProps<typeof MobileMenu>, "currentPath">;

function NavLinkList({ currentPath }: { currentPath: string | null }) {
  return (
    <div className="flex items-center gap-6">
      {NAV_LINKS.map((link) => (
        <motion.div
          key={link.href}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3, ease: "easeOut" }}
        >
          <Link
            href={link.href}
            className={cn(
              "text-sm font-medium transition-colors duration-150 relative",
              currentPath === link.href
                ? "text-primary-600"
                : "text-neutral-600 hover:text-primary-600"
            )}
            aria-current={currentPath === link.href ? "page" : undefined}
          >
            {link.label}
            {currentPath === link.href && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 rounded-full -mt-1"
              />
            )}
          </Link>
        </motion.div>
      ))}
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
  const { isAuthenticated, isPending, user, canAccessSellerDashboard, canAccessAdminDashboard } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Handle scroll effect - use callback to avoid sync setState in effect
  const handleScroll = useCallback(() => {
    setIsScrolled(window.scrollY > 10);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleSearch = useCallback((query: string) => {
    if (query.trim()) {
      router.push(`/listings?q=${encodeURIComponent(query.trim())}`);
    }
  }, [router]);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 border-b transition-all duration-300",
        isScrolled 
          ? "bg-white/95 backdrop-blur-sm shadow-md" 
          : "bg-white border-neutral-200"
      )}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-full" aria-label="Main navigation">
        <div className="flex h-full items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center" aria-label="Bechedaw Home">
              <Logo variant="full" className="h-8 w-auto" />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-8">
            {/* Navigation Links */}
            <Suspense fallback={<NavLinkList currentPath={null} />}>
              <CurrentPathNavLinks />
            </Suspense>

            {/* Search Bar */}
            <div className="hidden lg:block w-80">
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <SearchBar 
                  onSearch={handleSearch}
                  placeholder="Search listings..."
                />
              </motion.div>
            </div>

            {/* Auth Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="flex items-center gap-3"
            >
              <UserMenu />
            </motion.div>
          </div>

          {/* Mobile Menu Button */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="md:hidden"
          >
            <Button
              variant="ghost"
              size="icon"
              className="-ml-2"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-neutral-700" strokeWidth={2} />
              ) : (
                <Menu className="w-6 h-6 text-neutral-700" strokeWidth={2} />
              )}
            </Button>
          </motion.div>
        </div>

        {/* Mobile Search Bar (visible on mobile, hidden on lg+) */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="lg:hidden overflow-hidden"
        >
          <div className="mt-4 border-t border-neutral-200 pt-4">
            <SearchBar 
              onSearch={handleSearch}
              placeholder="Search listings..."
            />
          </div>
        </motion.div>

        {/* Mobile Menu Drawer */}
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
  );
}