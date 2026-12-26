import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions | Bechedaw",
  description: "Terms for using the Bechedaw marketplace.",
};

const sections = [
  ["Using Bechedaw", "By using Bechedaw, you agree to use the marketplace lawfully and provide accurate information when creating an account or placing an order."],
  ["Accounts", "Keep your sign-in details private and take responsibility for activity under your account. Contact us if you believe your account has been used without your permission."],
  ["Listings and orders", "Sellers are responsible for accurate listings and fulfilling accepted orders. Buyers should review listing details, pricing and delivery information before ordering."],
  ["Marketplace conduct", "Do not submit misleading listings, harass other members or use the service to violate another person’s rights. We may restrict access when these terms are violated."],
  ["Privacy and changes", "Our Privacy Policy explains how we handle personal information. We may update these terms as the marketplace changes and publish updates on this page."],
];

export default function TermsPage() {
  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Terms &amp; Conditions</h1>
        <p className="mt-4 leading-7 text-muted-foreground">These terms apply when you use the Bechedaw marketplace.</p>
        <div className="mt-8 space-y-6">
          {sections.map(([title, text], index) => (
            <section key={title} className="rounded-2xl border border-border bg-card p-5 sm:p-7">
              <h2 className="text-xl font-semibold">{index + 1}. {title}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">{text}</p>
            </section>
          ))}
        </div>
        <p className="mt-8 text-muted-foreground">
          Questions? <Link href="/contact" className="text-primary underline underline-offset-4">Contact us</Link>.
          {" "}<Link href="/privacy" className="text-primary underline underline-offset-4">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}
