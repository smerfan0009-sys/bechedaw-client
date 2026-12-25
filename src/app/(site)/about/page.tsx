import type { Metadata } from "next";
import Link from "next/link";
import { MotionConfig, type Variants } from "motion/react";
import * as motion from "motion/react-client";
import {
  ArrowRight,
  Bot,
  Check,
  ClipboardCheck,
  CreditCard,
  ShoppingBag,
  Star,
  Store,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us | Bechedaw",
  description:
    "Bechedaw is a community marketplace for pre-owned goods, with approved sellers, moderated listings, secure payments and buyer reviews.",
};

// Same motion pattern as the footer
const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const reveal = {
  variants: containerVariants,
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, margin: "-80px" },
} as const;

const steps = [
  {
    icon: UserCheck,
    title: "Seller approval",
    text: "A seller sends business details and a document. Listing opens only after an admin approves.",
  },
  {
    icon: ClipboardCheck,
    title: "Listing review",
    text: "Each product stays pending until it is approved. Only then can buyers see it.",
  },
  {
    icon: CreditCard,
    title: "Verified payment",
    text: "Our server confirms the payment with the gateway before an order is marked as paid.",
  },
  {
    icon: Star,
    title: "Buyer review",
    text: "After delivery, the buyer can rate the seller. One review for each order.",
  },
];

const differences = [
  {
    topic: "Trust",
    before: "No way to know who is selling.",
    after: "Every seller is approved by an admin before listing.",
  },
  {
    topic: "Search",
    before: "Endless scrolling through group posts.",
    after: "Filter by category, price, condition and location.",
  },
  {
    topic: "Payment",
    before: "Cash or risky manual transfers.",
    after: "Online checkout through Stripe or SSLCommerz.",
  },
  {
    topic: "Accountability",
    before: "Bad actors simply post again.",
    after: "Buyers leave reviews, and admins can ban or suspend accounts.",
  },
];

const audiences = [
  {
    icon: ShoppingBag,
    title: "For buyers",
    points: [
      "Find affordable second-hand goods near you",
      "Save favorites to your wishlist",
      "Track every order from payment to delivery",
    ],
  },
  {
    icon: Store,
    title: "For sellers",
    points: [
      "Turn things you no longer use into money",
      "Manage listings, sales and shipments in one dashboard",
      "Build a reputation through buyer reviews",
    ],
  },
];

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const card = "rounded-2xl border border-border bg-card";
const heading = "text-3xl font-bold tracking-tight sm:text-4xl";
const iconBox =
  "flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary";

const button = cn(
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold",
  "transition-all duration-200",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

export default function AboutPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-background text-foreground">
        {/* Hero */}
        <section className="relative isolate overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <div className="absolute -left-32 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-40 right-0 size-96 rounded-full bg-emerald-500/10 blur-3xl" />
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={cn(
              container,
              "grid items-center gap-12 pb-16 pt-28 lg:grid-cols-[1.2fr_1fr] lg:pb-24 lg:pt-32",
            )}
          >
            <motion.div variants={itemVariants}>
              <h1 className="max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                What you no longer use, someone nearby needs.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                Bechedaw is a community marketplace for pre-owned goods. We
                bring buying and selling out of scattered social media groups
                and into one organized, searchable place.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/listings"
                  className={cn(
                    button,
                    "bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  Explore Listings
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/dashboard/user/become-seller"
                  className={cn(
                    button,
                    "border border-border bg-card hover:border-primary/40 hover:bg-accent",
                  )}
                >
                  Start Selling
                </Link>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className={cn(card, "p-6 shadow-xl shadow-emerald-900/10 sm:p-8")}
            >
              <p className="text-lg font-semibold">
                A study table&apos;s second life
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                An example of how an item travels
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Seller approved by admin",
                  "Listing checked and published",
                  "Paid online, payment verified",
                  "Delivered and reviewed",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 rounded-xl bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground"
                  >
                    <Check className="size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        </section>

        {/* Why we exist */}
        <motion.section {...reveal} className={cn(container, "py-16 lg:py-24")}>
          <motion.div variants={itemVariants}>
            <h2 className={heading}>Why we built Bechedaw</h2>
            <p className="mt-4 max-w-2xl leading-8 text-muted-foreground">
              Selling a used phone or a sofa should not depend on luck. Here is
              what changes when the marketplace is built for it.
            </p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className={cn(card, "mt-10 overflow-hidden")}
          >
            <div className="hidden grid-cols-[1fr_2fr_2fr] border-b border-border text-sm font-semibold md:grid">
              <span className="p-5" />
              <span className="p-5">Social media groups</span>
              <span className="bg-secondary p-5 text-secondary-foreground">
                Bechedaw
              </span>
            </div>
            {differences.map((row) => (
              <div
                key={row.topic}
                className="grid border-b border-border text-sm last:border-b-0 md:grid-cols-[1fr_2fr_2fr]"
              >
                <h3 className="p-5 pb-2 text-base font-semibold md:pb-5">
                  {row.topic}
                </h3>
                <p className="px-5 pb-4 leading-6 text-muted-foreground md:py-5">
                  <span className="font-semibold md:sr-only">Groups: </span>
                  {row.before}
                </p>
                <p className="bg-secondary p-5 font-medium leading-6 text-secondary-foreground">
                  <span className="font-semibold md:sr-only">Bechedaw: </span>
                  {row.after}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.section>

        {/* How trust works */}
        <motion.section
          {...reveal}
          className="border-y border-border bg-muted/50"
        >
          <div className={cn(container, "py-16 lg:py-24")}>
            <motion.h2 variants={itemVariants} className={heading}>
              Four checks between listing and review
            </motion.h2>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <motion.li
                  key={step.title}
                  variants={itemVariants}
                  className={cn(
                    card,
                    "p-6 transition-colors duration-200 hover:border-primary/40",
                  )}
                >
                  <div className={iconBox}>
                    <step.icon className="size-5" />
                  </div>
                  <h3 className="mt-5 font-semibold">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {step.text}
                  </p>
                </motion.li>
              ))}
            </ol>
          </div>
        </motion.section>

        {/* Buyers and sellers */}
        <motion.section
          {...reveal}
          className={cn(container, "grid gap-5 py-16 md:grid-cols-2 lg:py-24")}
        >
          {audiences.map((audience) => (
            <motion.div
              key={audience.title}
              variants={itemVariants}
              className={cn(card, "p-6 sm:p-8")}
            >
              <div className="flex items-center gap-3">
                <div className={iconBox}>
                  <audience.icon className="size-5" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">
                  {audience.title}
                </h2>
              </div>
              <ul className="mt-6 space-y-4">
                {audience.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 text-sm leading-6 text-muted-foreground"
                  >
                    <Check className="mt-1 size-4 shrink-0 text-primary" />
                    {point}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.section>

        {/* AI assistant */}
        <motion.section {...reveal} className={container}>
          <motion.div
            variants={itemVariants}
            className={cn(
              card,
              "grid items-center gap-8 p-6 sm:p-10 md:grid-cols-2",
            )}
          >
            <div>
              <div className={iconBox}>
                <Bot className="size-5" />
              </div>
              <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                Meet Bechedaw Assistant
              </h2>
              <p className="mt-4 max-w-lg leading-8 text-muted-foreground">
                Describe what you want in your own words. The assistant suggests
                matching listings from the marketplace and answers questions
                about buying, selling, payments and reviews.
              </p>
            </div>
            <figure className="md:justify-self-end">
              <blockquote className="max-w-sm rounded-2xl rounded-br-sm bg-secondary px-6 py-5 text-lg font-medium text-secondary-foreground">
                I need a used iPhone under 30,000 BDT in Dhaka.
              </blockquote>
              <figcaption className="mt-3 text-right text-xs text-muted-foreground">
                Try asking something like this
              </figcaption>
            </figure>
          </motion.div>
        </motion.section>

        {/* CTA */}
        <motion.section {...reveal} className={cn(container, "py-16 lg:py-24")}>
          <motion.div
            variants={itemVariants}
            className="flex flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-[#047857] to-[#064E3B] px-6 py-12 text-center text-white sm:px-10"
          >
            <div>
              <h2 className={heading}>Have something to sell?</h2>
              <p className="mt-3 text-emerald-50">
                Create a seller account and list it once you are approved.
              </p>
            </div>
            <div className="flex w-full flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/user/become-seller"
                className={cn(button, "bg-white text-[#064E3B] hover:bg-emerald-50")}
              >
                Start Selling
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className={cn(button, "border border-white/40 hover:bg-white/10")}
              >
                Contact Us
              </Link>
            </div>
          </motion.div>
        </motion.section>
      </main>
    </MotionConfig>
  );
}