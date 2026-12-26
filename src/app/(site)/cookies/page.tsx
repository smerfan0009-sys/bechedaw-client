import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
    title: "Cookie Policy | Bechedaw",
    description:
        "Learn how Bechedaw uses cookies and similar technologies to operate and improve its marketplace.",
};

const sections = [
    {
        title: "What are cookies?",
        text: "Cookies are small text files that websites may store in your browser. They help websites remember information between visits, maintain sessions and provide a more consistent experience.",
    },
    {
        title: "How Bechedaw uses cookies",
        text: "Bechedaw may use cookies and similar browser storage to support essential marketplace functionality, maintain secure sign-in sessions, remember preferences and improve the reliability of the website.",
    },
    {
        title: "Essential cookies",
        text: "Some browser storage is necessary for core features such as authentication, account security and navigation between pages. Disabling essential cookies may prevent parts of Bechedaw from working correctly.",
    },
    {
        title: "Preference storage",
        text: "We may use cookies or similar technologies to remember your preferences and improve your experience when you return to the marketplace. These preferences may include display and interface settings.",
    },
    {
        title: "Third-party services",
        text: "Some features may rely on third-party providers, such as authentication or payment services. When you use those features, the relevant provider may use its own cookies or similar technologies under its privacy and cookie policies.",
    },
    {
        title: "Managing cookies",
        text: "You can review, restrict or delete cookies through your browser settings. The available controls vary by browser. Remember that restricting essential cookies may affect sign-in, security and other marketplace functionality.",
    },
    {
        title: "Changes to this policy",
        text: "We may update this Cookie Policy when our services or practices change. Any revised version will be published on this page. We encourage you to review it periodically.",
    },
];

export default function CookiesPage() {
    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20">
                <header className="mb-10 rounded-3xl border border-border bg-card p-6 sm:p-10">
                    <div className="mb-5 inline-flex rounded-2xl bg-primary/10 p-3 text-primary">
                        <Cookie className="size-7" aria-hidden="true" />
                    </div>

                    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                        Bechedaw Legal
                    </p>

                    <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                        Cookie Policy
                    </h1>

                    <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                        This page explains how Bechedaw uses cookies and similar
                        technologies when you browse or use our community marketplace.
                    </p>

                    <p className="mt-5 text-sm text-muted-foreground">
                        Last updated: December 26, 2026
                    </p>
                </header>

                <div className="space-y-6">
                    {sections.map((section, index) => (
                        <section
                            key={section.title}
                            className="rounded-2xl border border-border bg-card p-5 sm:p-7"
                        >
                            <h2 className="text-xl font-semibold tracking-tight">
                                {index + 1}. {section.title}
                            </h2>

                            <p className="mt-3 leading-7 text-muted-foreground">
                                {section.text}
                            </p>
                        </section>
                    ))}

                    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                        <div className="flex items-center gap-3">
                            <ShieldCheck
                                className="size-5 shrink-0 text-primary"
                                aria-hidden="true"
                            />

                            <h2 className="text-xl font-semibold">Related policies</h2>
                        </div>

                        <p className="mt-3 leading-7 text-muted-foreground">
                            For more information about how we handle personal information
                            and marketplace usage, please review our other policies.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-4">
                            <Link
                                href="/privacy"
                                className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
                            >
                                Privacy Policy
                            </Link>

                            <Link
                                href="/terms"
                                className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
                            >
                                Terms & Conditions
                            </Link>

                            <Link
                                href="/contact"
                                className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
                            >
                                Contact Us
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}