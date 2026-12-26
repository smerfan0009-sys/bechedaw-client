import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Bechedaw",
  description: "Learn how Bechedaw handles your personal information.",
};

const sections = [
  {
    title: "Information we collect",
    text: "When you create an account or use Bechedaw, we may collect your name, email address, phone number and delivery address. If you sign in with Google, we receive the account information you authorize Google to share. We also collect information you submit in listings, orders, reviews and support requests.",
  },
  {
    title: "How we use information",
    text: "We use this information to operate your account, display listings, process orders, arrange delivery, respond to requests and help keep the marketplace reliable. We may use activity and device information to understand how the service is used and improve it.",
  },
  {
    title: "When information is shared",
    text: "Information needed to complete a transaction may be shared with the buyer or seller involved. Service providers may receive information needed to support payments, hosting or other marketplace functions. We may also disclose information when required by law.",
  },
  {
    title: "Cookies and preferences",
    text: "Bechedaw uses cookies and similar storage to maintain sign-in sessions and remember preferences such as your theme. Your browser settings can control stored data, though disabling cookies may affect sign-in.",
  },
  {
    title: "Retention and protection",
    text: "We keep information for as long as needed to provide the service, resolve disputes and meet applicable obligations. We take measures to protect personal information, but no online service can guarantee absolute security.",
  },
  {
    title: "Your choices",
    text: "You can update available account details in your profile. To ask about access, correction or deletion of personal information, contact us through the contact page. Some records may need to be retained for transactions or legal obligations.",
  },
  {
    title: "Children and policy updates",
    text: "Bechedaw is not intended for children to use independently. If you believe a child has provided personal information, please contact us. We may update this policy as the service changes and will publish the revised policy on this page.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20">
        <div className="mb-10 rounded-3xl border border-border bg-card p-6 sm:p-10">
          <div className="mb-5 inline-flex rounded-2xl bg-primary/10 p-3 text-primary">
            <ShieldCheck className="size-7" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Privacy Policy</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            This policy explains how Bechedaw collects, uses and shares information when you use our marketplace.
          </p>
        </div>
        <div className="space-y-6">
          {sections.map((section, index) => (
            <section key={section.title} className="rounded-2xl border border-border bg-card p-5 sm:p-7">
              <h2 className="text-xl font-semibold tracking-tight">
                {index + 1}. {section.title}
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">{section.text}</p>
            </section>
          ))}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <h2 className="text-xl font-semibold">Contact us</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              For privacy questions, visit our{" "}
              <Link href="/contact" className="font-medium text-primary underline underline-offset-4">
                contact page
              </Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
