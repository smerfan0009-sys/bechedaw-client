"use client";

import { startTransition, useEffect, useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { Logo } from "./Logo";


// Social Media SVG Icons (since lucide-react doesn't have them)
const SocialIcons = {
  Facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  Twitter: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  ),
  Linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
};

const FOOTER_LINKS = {
  quickLinks: [
    { href: "/", label: "Home" },
    { href: "/listings", label: "Browse Listings" },
    { href: "/categories", label: "Categories" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/terms", label: "Terms & Conditions" },
  ],
  support: [
    { href: "/help", label: "Help Center" },
    { href: "/safety", label: "Safety Tips" },
    { href: "/disputes", label: "Dispute Resolution" },
    { href: "/seller-guide", label: "Seller Guide" },
    { href: "/buyer-guide", label: "Buyer Guide" },
  ],
  company: [
    { href: "/about", label: "About Bechedaw" },
    { href: "/careers", label: "Careers" },
    { href: "/press", label: "Press" },
    { href: "/blog", label: "Blog" },
    { href: "/partners", label: "Partners" },
  ],
};

const CONTACT_INFO = {
  email: "support@bechedaw.com",
  phone: "+880 1XXXXXXXXX",
  address: "Dhaka, Bangladesh",
};

const SOCIAL_LINKS = [
  { icon: SocialIcons.Facebook, href: "https://facebook.com/bechedaw", label: "Facebook" },
  { icon: SocialIcons.Twitter, href: "https://x.com/bechedaw", label: "X (Twitter)" },
  { icon: SocialIcons.Instagram, href: "https://instagram.com/bechedaw", label: "Instagram" },
  { icon: SocialIcons.Linkedin, href: "https://linkedin.com/company/bechedaw", label: "LinkedIn" },
];

export function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    startTransition(() => {
      setYear(new Date().getFullYear());
    });
  }, []);

  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-neutral-50 border-t border-neutral-200"
      role="contentinfo"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" aria-label="Bechedaw Home">
              <Logo variant="full" size="lg" />
            </Link>
            <p className="text-neutral-600 text-base leading-relaxed max-w-xs">
              Bechedaw is Bangladesh&apos;s trusted community marketplace for pre-owned goods. 
              Buy and sell with confidence in a safe, verified environment.
            </p>
            
            {/* Social Links */}
            <div className="flex items-center gap-4">
              {SOCIAL_LINKS.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-neutral-100 text-neutral-600 transition-all duration-200 hover:bg-primary-100 hover:text-primary-600"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label="Quick links">
            <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.quickLinks.map((link) => (
                <motion.li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-neutral-600 hover:text-primary-600 transition-colors duration-150 text-sm flex items-center gap-2 group"
                  >
                    {link.label}
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2.5} />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>

          {/* Support */}
          <nav aria-label="Support links">
            <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.support.map((link) => (
                <motion.li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-neutral-600 hover:text-primary-600 transition-colors duration-150 text-sm flex items-center gap-2 group"
                  >
                    {link.label}
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2.5} />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company links">
            <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-3" role="list">
              {FOOTER_LINKS.company.map((link) => (
                <motion.li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-neutral-600 hover:text-primary-600 transition-colors duration-150 text-sm flex items-center gap-2 group"
                  >
                    {link.label}
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2.5} />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>

          {/* Contact & Newsletter */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-4">Contact Us</h3>
              <ul className="space-y-3" role="list">
                <li className="flex items-start gap-3 text-neutral-600 text-sm">
                  <Mail className="w-5 h-5 text-neutral-400 mt-0.5 flex-shrink-0" strokeWidth={2} />
                  <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-primary-600 transition-colors">
                    {CONTACT_INFO.email}
                  </a>
                </li>
                <li className="flex items-start gap-3 text-neutral-600 text-sm">
                  <Phone className="w-5 h-5 text-neutral-400 mt-0.5 flex-shrink-0" strokeWidth={2} />
                  <a href={`tel:${CONTACT_INFO.phone}`} className="hover:text-primary-600 transition-colors">
                    {CONTACT_INFO.phone}
                  </a>
                </li>
                <li className="flex items-start gap-3 text-neutral-600 text-sm">
                  <MapPin className="w-5 h-5 text-neutral-400 mt-0.5 flex-shrink-0" strokeWidth={2} />
                  <span>{CONTACT_INFO.address}</span>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="pt-4 border-t border-neutral-200">
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-3">Newsletter</h3>
              <p className="text-neutral-600 text-sm mb-3">Get updates on new listings and features</p>
              <form className="flex gap-2" action="/api/newsletter" method="POST">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  type="email"
                  id="newsletter-email"
                  name="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 placeholder:text-neutral-400 transition-all"
                  required
                />
                <button
                  type="submit"
                  className="btn-primary px-4 py-2.5 text-sm font-medium whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
              <p className="text-xs text-neutral-400 mt-2">UI only - no backend integration yet</p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-neutral-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-500 text-sm">
              © {year ?? "..."} Bechedaw.com. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-neutral-500">
              <Link href="/privacy" className="hover:text-primary-600 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-primary-600 transition-colors">Terms of Service</Link>
              <Link href="/cookies" className="hover:text-primary-600 transition-colors">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}