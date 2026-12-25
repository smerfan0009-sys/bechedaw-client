import type { Metadata } from "next";
import { MotionConfig, type Variants } from "motion/react";
import * as motion from "motion/react-client";
import { ChevronDown, Mail, ShieldCheck, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Bechedaw",
  description:
    "Send the Bechedaw team a question about buying, selling, payments or your account.",
};

// Same motion pattern as the footer and About page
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

const helpTopics = [
  {
    icon: Store,
    title: "Selling",
    text: "Seller applications, listing approval and managing your sales.",
  },
  {
    icon: ShieldCheck,
    title: "Safety",
    text: "Report a suspicious listing or account. Include its title or link.",
  },
];

const faqs = [
  {
    question: "How do I become a seller?",
    answer:
      "Choose the sell option when you register, or apply from the Become a Seller page. You can list products after an admin approves you.",
  },
  {
    question: "Why is my listing not visible yet?",
    answer:
      "Every new listing stays pending until an admin approves it. It appears on the marketplace after that.",
  },
  {
    question: "How do I pay for an item?",
    answer:
      "Choose Buy Now on a listing, confirm your shipping details and pay through Stripe or SSLCommerz.",
  },
  {
    question: "When can I leave a review?",
    answer:
      "After your order is marked as delivered. You can submit one review for each order.",
  },
];

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const card = "rounded-2xl border border-border bg-card";
const iconBox =
  "flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary";

export default function ContactPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate overflow-hidden bg-background text-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem]"
        >
          <div className="absolute -left-32 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-0 top-24 size-96 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className={cn(container, "pb-16 pt-28 lg:pb-24 lg:pt-32")}
        >
          <motion.header variants={itemVariants} className="max-w-2xl">
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              How can we help?
            </h1>
            <p className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg">
              Ask us about buying, selling, payments or your account.
            </p>
          </motion.header>

          <div className="mt-10 grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
            <motion.section
              variants={itemVariants}
              aria-labelledby="form-heading"
              className={cn(card, "p-6 sm:p-8")}
            >
              <h2 id="form-heading" className="text-2xl font-bold tracking-tight">
                Send us a message
              </h2>
              <ContactForm />
            </motion.section>

            <motion.aside variants={itemVariants} className="space-y-5">
              <div className={cn(card, "p-6")}>
                <div className={iconBox}>
                  <Mail className="size-5" />
                </div>
                <h2 className="mt-4 font-semibold">Email us</h2>
                <a
                  href="mailto:hello@bechedaw.com"
                  className="mt-1 inline-block text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  hello@bechedaw.com
                </a>
              </div>

              {helpTopics.map((topic) => (
                <div key={topic.title} className={cn(card, "flex gap-4 p-6")}>
                  <div className={iconBox}>
                    <topic.icon className="size-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{topic.title}</h2>
                    <p className="mt-1 text-sm leading-7 text-muted-foreground">
                      {topic.text}
                    </p>
                  </div>
                </div>
              ))}
            </motion.aside>
          </div>

          {/* FAQ */}
          <motion.section variants={itemVariants} className="mt-16 lg:mt-24">
            <h2 className="text-3xl font-bold tracking-tight">
              Common questions
            </h2>
            <div className={cn(card, "mt-8 divide-y divide-border")}>
              {faqs.map((faq) => (
                <details key={faq.question} className="group px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-5 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <ChevronDown className="size-4 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="max-w-2xl pb-5 text-sm leading-7 text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </motion.section>
        </motion.div>
      </main>
    </MotionConfig>
  );
}