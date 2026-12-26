
"use client";

import { motion, type Variants } from "motion/react";
import Link from "next/link";
import {
  ArrowRight,
  Mail,
} from "lucide-react";
import { Logo } from "./Logo";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => { };

function useCurrentYear() {
  return useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026,
  );
}

const footerVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "#categories", label: "Categories" },
];

const companyLinks = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
];;

const socialLinks = [
  {
    label: "Facebook",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V10H7.7v3h2.7v8h3.1Z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 9.24h-6.658l-5.214-6.817-5.964 6.817H1.683l7.73-8.835L1.254 2.25h6.827l4.713 6.231 5.45-6.231Zm-1.16 15.875h1.833L7.011 3.79H5.044l12.04 14.335Z" />
      </svg>
    ),
  },
];

function SocialLink({
  label,
  href,
  icon,
}: {
  label: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      whileHover={{ y: -3, scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "flex size-10 items-center justify-center rounded-xl",
        "border border-border bg-card text-muted-foreground",
        "transition-colors duration-200",
        "hover:border-primary/40 hover:bg-primary/10 hover:text-primary",
      )}
    >
      <span className="size-[18px]">{icon}</span>
    </motion.a>
  );
}

function NewsletterForm() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-3"
    >
      <label htmlFor="footer-email" className="sr-only">
        Email address
      </label>

      <div className="relative">
        <Input
          id="footer-email"
          type="email"
          placeholder="Enter your email"
          className={cn(
            "h-12 rounded-xl border-border bg-background pr-12",
            "text-foreground placeholder:text-muted-foreground",
            "focus-visible:border-primary focus-visible:ring-primary/20",
          )}
        />

        <button
          type="submit"
          aria-label="Subscribe to newsletter"
          className={cn(
            "absolute right-1.5 top-1/2 flex size-9",
            "-translate-y-1/2 items-center justify-center rounded-lg",
            "bg-primary text-primary-foreground",
            "transition-all duration-200 hover:bg-primary/90",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          <ArrowRight className="size-4" />
        </button>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Newsletter signup is coming soon. Stay tuned!
      </p>
    </form>
  );
}

export function Footer() {
  const currentYear = useCurrentYear();

  return (
    <motion.footer
      variants={footerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      className={cn(
        "relative isolate w-full overflow-hidden",
        "border-t border-border bg-background",
        "text-foreground",
      )}
      role="contentinfo"
    >
      {/* Subtle background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-32 -top-40 size-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 right-0 size-96 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand */}
          <motion.div variants={itemVariants}>
            <Link
              href="/"
              aria-label="Bechedaw Home"
              className="mb-5 inline-flex"
            >
              <Logo variant="full" size="lg" />
            </Link>

            <p className="mb-6 max-w-xs text-sm leading-7 text-muted-foreground">
              Buy, sell, and discover pre-owned products in a trusted
              community marketplace. Give great products a second life.
            </p>

            <div
              className="flex items-center gap-2.5"
              aria-label="Social media links"
            >
              {socialLinks.map((social) => (
                <SocialLink key={social.label} {...social} />
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.nav
            variants={itemVariants}
            aria-label="Quick navigation"
          >
            <h3 className="mb-5 text-sm font-semibold tracking-wide text-foreground">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "group inline-flex items-center gap-1.5 text-sm",
                      "text-muted-foreground transition-colors",
                      "hover:text-primary",
                    )}
                  >
                    {link.label}
                    <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>

          {/* Company & Contact */}
          <motion.div variants={itemVariants}>
            <h3 className="mb-5 text-sm font-semibold tracking-wide text-foreground">
              Company
            </h3>

            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-border pt-5">
              <h4 className="mb-3 text-sm font-semibold text-foreground">
                Get in touch
              </h4>

              <a
                href="mailto:hello@bechedaw.com"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <Mail className="size-4 text-primary" />
                hello@bechedaw.com
              </a>
            </div>
          </motion.div>

          {/* Newsletter */}
          <motion.div variants={itemVariants}>
            <h3 className="mb-3 text-sm font-semibold tracking-wide text-foreground">
              Stay Connected
            </h3>

            <p className="mb-5 text-sm leading-6 text-muted-foreground">
              Get marketplace updates, latest deals, and useful tips delivered
              to your inbox.
            </p>

            <NewsletterForm />
          </motion.div>
        </div>

        {/* Copyright */}
        <motion.div
          variants={itemVariants}
          className={cn(
            "mt-12 flex flex-col items-center justify-between gap-3",
            "border-t border-border pt-7 text-center sm:flex-row sm:text-left",
          )}
        >
          <p className="text-sm text-muted-foreground">
            © {currentYear} Bechedaw.com. All rights reserved.
          </p>

          <p className="text-xs text-muted-foreground">
            Built for the community.
          </p>
        </motion.div>
      </div>
    </motion.footer>
  );
}
