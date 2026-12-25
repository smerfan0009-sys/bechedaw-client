
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    CreditCard,
    PackageCheck,
    Search,
    ShieldCheck,
    Sparkles,
    Star,
    Store,
    UserRoundPlus,
} from "lucide-react";

const steps = [
    {
        number: "01",
        title: "Join the Community",
        description:
            "Create your free Bechedaw account and choose how you want to participate — as a buyer looking for great deals or a seller ready to list.",
        detail: "Quick & easy registration",
        tag: "GET STARTED",
        icon: UserRoundPlus,
        iconBg: "bg-primary-50 dark:bg-primary-900/50",
        iconColor: "text-primary-600 dark:text-primary-400",
        glow: "group-hover:bg-primary-100 dark:group-hover:bg-primary-900/60",
    },
    {
        number: "02",
        title: "Discover or List",
        description:
            "Explore pre-owned products across different categories, or create your own listing and give your unused items a new home.",
        detail: "Something for everyone",
        tag: "EXPLORE MARKETPLACE",
        icon: Search,
        iconBg: "bg-primary-50 dark:bg-primary-900/50",
        iconColor: "text-primary-600 dark:text-primary-400",
        glow: "group-hover:bg-primary-100 dark:group-hover:bg-primary-900/60",
    },
    {
        number: "03",
        title: "Transact with Confidence",
        description:
            "Find what you need, confirm the order details, and complete your purchase through the available payment options.",
        detail: "Payment made simple",
        tag: "SECURE TRANSACTION",
        icon: ShieldCheck,
        iconBg: "bg-primary-50 dark:bg-primary-900/50",
        iconColor: "text-primary-600 dark:text-primary-400",
        glow: "group-hover:bg-primary-100 dark:group-hover:bg-primary-900/60",
    },
    {
        number: "04",
        title: "Receive & Share",
        description:
            "Get your product, share your experience, and leave a review. Your feedback helps make Bechedaw a more trusted community.",
        detail: "Build community trust",
        tag: "YOUR EXPERIENCE MATTERS",
        icon: PackageCheck,
        iconBg: "bg-primary-50 dark:bg-primary-900/50",
        iconColor: "text-primary-600 dark:text-primary-400",
        glow: "group-hover:bg-primary-100 dark:group-hover:bg-primary-900/60",
    },
];

export default function HowItWorks() {
    return (
        <section className="relative isolate overflow-hidden bg-background py-20 text-foreground transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100 sm:py-24 lg:py-28">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-[100px] dark:bg-primary/30" />
            <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-secondary/20 blur-[100px] dark:bg-secondary/30" />

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section heading */}
                <div className="mx-auto mb-16 max-w-3xl text-center lg:mb-20">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-white px-4 py-2 shadow-sm transition-colors dark:border-emerald-800/70 dark:bg-zinc-900">
                        <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-xs font-bold tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
                            YOUR JOURNEY STARTS HERE
                        </span>
                    </div>

                    <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-5xl">
                        How{" "}
                        <span className="relative inline-block text-emerald-600 dark:text-emerald-400">
                            Bechedaw
                            <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-emerald-200/80 dark:bg-emerald-500/30" />
                        </span>{" "}
                        Works
                    </h2>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400 sm:text-lg">
                        A better way to buy and sell pre-owned products.
                        From discovering great deals to giving your items a
                        second life, getting started is simple.
                    </p>
                </div>

                {/* Steps */}
                <div className="relative">
                    {/* Desktop connector line */}
                    <div className="pointer-events-none absolute left-[12%] right-[12%] top-[54px] hidden border-t-2 border-dashed border-emerald-200 dark:border-emerald-900 xl:block" />

                    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                        {steps.map((step, index) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.number}
                                    className="group relative flex h-full flex-col rounded-[28px] border border-zinc-200/80 bg-white p-6 shadow-[0_4px_24px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-[0_20px_50px_rgba(16,185,129,0.10)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none dark:hover:border-emerald-800 dark:hover:shadow-[0_20px_50px_rgba(16,185,129,0.08)] sm:p-7"
                                >
                                    {/* Card top */}
                                    <div className="relative z-10 mb-8 flex items-center justify-between">
                                        <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-extrabold tracking-wider text-zinc-500 transition-colors group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:border-emerald-800 dark:group-hover:bg-emerald-950 dark:group-hover:text-emerald-400">
                                            STEP {step.number}
                                        </span>

                                        <div
                                            className={`flex h-[68px] w-[68px] items-center justify-center rounded-[22px] ${step.iconBg} ${step.iconColor} ${step.glow} shadow-sm transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-110`}
                                        >
                                            <Icon
                                                className="h-8 w-8"
                                                strokeWidth={1.7}
                                            />
                                        </div>
                                    </div>

                                    {/* Step title */}
                                    <h3 className="text-xl font-bold tracking-tight text-zinc-900 transition-colors duration-300 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400 sm:text-[22px]">
                                        {step.title}
                                    </h3>

                                    {/* Description */}
                                    <p className="mt-3 flex-1 text-sm leading-7 text-zinc-500 dark:text-zinc-400">
                                        {step.description}
                                    </p>

                                    {/* Card bottom */}
                                    <div className="mt-8 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                                            <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                                                {step.detail}
                                            </span>
                                        </div>

                                        <p className="mt-2 pl-6 text-[10px] font-bold tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                                            {step.tag}
                                        </p>
                                    </div>

                                    {/* Connector arrow */}
                                    {index !== steps.length - 1 && (
                                        <div className="absolute -right-4 top-[46px] z-20 hidden h-8 w-8 items-center justify-center rounded-full border border-emerald-100 bg-white text-emerald-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-400 xl:flex">
                                            <ArrowRight className="h-4 w-4" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom CTA */}
                <div className="relative mt-16 overflow-hidden rounded-[32px] bg-zinc-950 px-7 py-10 shadow-xl shadow-zinc-900/10 dark:border dark:border-zinc-800 dark:bg-[#111c19] dark:shadow-black/20 sm:px-10 lg:mt-20 lg:px-14 lg:py-12">
                    {/* CTA decorations */}
                    <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[45px] border-emerald-500/10" />
                    <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

                    <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                        <div className="max-w-xl">
                            <div className="mb-4 inline-flex items-center gap-2 text-emerald-400">
                                <Star className="h-4 w-4 fill-current" />
                                <span className="text-xs font-bold tracking-[0.18em]">
                                    YOUR NEXT GREAT FIND AWAITS
                                </span>
                            </div>

                            <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                                Ready to be part of{" "}
                                <span className="text-emerald-400">
                                    Bechedaw
                                </span>
                                ?
                            </h3>

                            <p className="mt-4 max-w-lg text-sm leading-7 text-zinc-400 sm:text-base">
                                Discover amazing pre-owned products, find
                                better value, or turn your unused items into
                                someone else&apos;s favorite find.
                            </p>
                        </div>

                        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            <Link
                                href="/listings"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-400"
                            >
                                Explore Listings
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>

                            <Link
                                href="/dashboard/user/become-seller"
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/50 hover:bg-white/10"
                            >
                                <Store className="h-4 w-4" />
                                Become a Seller
                            </Link>
                        </div>
                    </div>

                    {/* Trust indicators */}
                    <div className="relative mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-6">
                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                            Community-driven marketplace
                        </div>

                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                            <Search className="h-4 w-4 text-emerald-400" />
                            Discover great deals
                        </div>

                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                            <CreditCard className="h-4 w-4 text-emerald-400" />
                            Convenient payment options
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
