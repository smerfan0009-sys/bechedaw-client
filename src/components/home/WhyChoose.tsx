
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    ClipboardCheck,
    CreditCard,
    MessageSquareText,
    Sparkles,
    ShieldCheck,
    Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Benefit {
    number: string;
    title: string;
    description: string;
    detail: string;
    icon: LucideIcon;
}

const benefits: Benefit[] = [
    {
        number: "01",
        title: "Verified Sellers",
        description:
            "Shop with greater confidence through our seller approval process.",
        detail: "Seller applications are reviewed before approval.",
        icon: BadgeCheck,
    },
    {
        number: "02",
        title: "Moderated Listings",
        description:
            "Find genuine second-hand deals through our listing moderation process.",
        detail: "Listings are reviewed before appearing publicly.",
        icon: ClipboardCheck,
    },
    {
        number: "03",
        title: "Secure Payments",
        description:
            "Enjoy a smoother checkout experience with integrated payment gateways.",
        detail: "Payment processing through supported gateways.",
        icon: ShieldCheck,
    },
    {
        number: "04",
        title: "Community Reviews",
        description:
            "Make informed decisions with feedback from other buyers.",
        detail: "Reviews help build trust across the community.",
        icon: Star,
    },
    {
        number: "05",
        title: "AI Shopping Assistant",
        description:
            "Get help discovering products and finding answers with our AI assistant.",
        detail: "Smarter product discovery, right when you need it.",
        icon: Sparkles,
    },
];

export default function WhyChoose() {
    return (
        <section className="relative overflow-hidden bg-white py-20 transition-colors duration-300 dark:bg-zinc-950 sm:py-24 lg:py-28">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-emerald-200/20 blur-[110px] dark:bg-emerald-500/5" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-teal-200/20 blur-[110px] dark:bg-teal-500/5" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section heading */}
                <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold tracking-widest text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <ShieldCheck className="h-4 w-4" />
                        TRUSTED MARKETPLACE EXPERIENCE
                    </div>

                    <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-5xl">
                        Why Choose{" "}
                        <span className="text-emerald-600 dark:text-emerald-400">
                            Bechedaw?
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-zinc-500 dark:text-zinc-400 sm:text-base">
                        Buying and selling pre-owned products should feel
                        simple and trustworthy. We bring the tools and
                        features together to make your marketplace
                        experience better.
                    </p>
                </div>

                {/* Benefits grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
                    {benefits.map((benefit, index) => {
                        const Icon = benefit.icon;

                        return (
                            <div
                                key={benefit.number}
                                className={`group relative overflow-hidden rounded-[28px] border border-zinc-200/80 bg-[#f8faf9] p-6 transition-all duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:bg-white hover:shadow-xl hover:shadow-emerald-950/5 dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-emerald-800 dark:hover:bg-zinc-900 dark:hover:shadow-emerald-950/20 sm:p-7 ${index < 3
                                    ? "lg:col-span-2"
                                    : "lg:col-span-3"
                                    }`}
                            >
                                {/* Hover glow */}
                                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-emerald-100/0 blur-3xl transition-colors duration-500 group-hover:bg-emerald-200/50 dark:group-hover:bg-emerald-500/10" />

                                {/* Card top */}
                                <div className="relative flex items-start justify-between">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:rotate-[-5deg] group-hover:bg-emerald-500 group-hover:text-white dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-400 dark:group-hover:border-emerald-500 dark:group-hover:bg-emerald-500 dark:group-hover:text-white">
                                        <Icon
                                            className="h-7 w-7"
                                            strokeWidth={1.7}
                                        />
                                    </div>

                                    <span className="text-sm font-extrabold tracking-widest text-zinc-300 transition-colors group-hover:text-emerald-500 dark:text-zinc-700 dark:group-hover:text-emerald-400">
                                        {benefit.number}
                                    </span>
                                </div>

                                {/* Card content */}
                                <div className="relative mt-7">
                                    <h3 className="text-xl font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                                        {benefit.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-zinc-500 dark:text-zinc-400">
                                        {benefit.description}
                                    </p>
                                </div>

                                {/* Card footer */}
                                <div className="relative mt-6 flex items-start gap-2 border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
                                    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                        <BadgeCheck className="h-3.5 w-3.5" />
                                    </div>

                                    <p className="text-xs font-medium leading-5 text-zinc-500 dark:text-zinc-400">
                                        {benefit.detail}
                                    </p>
                                </div>

                                {/* Decorative arrow */}
                                <div className="absolute bottom-6 right-6 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-zinc-400 opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 dark:bg-zinc-800 dark:text-zinc-300">
                                    <ArrowUpRight className="h-4 w-4" />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Bottom trust message */}
                <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-[28px] border border-emerald-100 bg-emerald-50/70 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/20 sm:flex-row sm:p-8">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
                            <MessageSquareText className="h-6 w-6" />
                        </div>

                        <div>
                            <h3 className="font-bold text-zinc-900 dark:text-white">
                                A marketplace built around community.
                            </h3>
                            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                                Better connections. Smarter shopping. More value.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/listings"
                        className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-emerald-600/30 sm:w-fit"
                    >
                        Explore Marketplace
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
