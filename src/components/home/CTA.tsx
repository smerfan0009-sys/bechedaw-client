
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    ShoppingBag,
    Sparkles,
    Store,
} from "lucide-react";

export default function CTA() {
    return (
        <section className="relative overflow-hidden bg-white py-20 transition-colors duration-300 dark:bg-zinc-950 sm:py-24 lg:py-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-14 shadow-2xl shadow-emerald-900/15 sm:rounded-[40px] sm:px-12 sm:py-16 lg:px-20 lg:py-20">
                    {/* Background decorations */}
                    <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border-[50px] border-white/[0.06]" />
                    <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full border-[50px] border-white/[0.06]" />
                    <div className="pointer-events-none absolute right-1/3 top-0 h-64 w-64 rounded-full bg-teal-300/10 blur-[100px]" />

                    <div className="relative z-10 grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
                        {/* Left content */}
                        <div className="max-w-2xl text-center lg:text-left">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-emerald-50 backdrop-blur-sm">
                                <Sparkles className="h-4 w-4" />
                                YOUR NEXT GREAT FIND STARTS HERE
                            </div>

                            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl xl:text-[56px]">
                                Ready to Make a{" "}
                                <span className="text-emerald-200">
                                    Great Deal?
                                </span>
                            </h2>

                            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-emerald-50/85 sm:text-base sm:leading-8 lg:mx-0">
                                Discover amazing pre-owned products, connect
                                with your community, or give your unused
                                belongings a new home. Your next great deal
                                is just a click away.
                            </p>

                            {/* CTA buttons */}
                            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                                <Link
                                    href="/listings"
                                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-700 shadow-lg shadow-emerald-950/10 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-50 hover:shadow-xl"
                                >
                                    <ShoppingBag className="h-4 w-4" />
                                    Explore Listings
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </Link>

                                <Link
                                    href="/dashboard/user/become-seller"
                                    className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/50 hover:bg-white/20"
                                >
                                    <Store className="h-4 w-4" />
                                    Start Selling
                                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </Link>
                            </div>

                            {/* Trust note */}
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-medium text-emerald-50/80 lg:justify-start">
                                <span className="inline-flex items-center gap-1.5">
                                    <BadgeCheck className="h-4 w-4 text-emerald-200" />
                                    Community marketplace
                                </span>
                                <span className="hidden h-1 w-1 rounded-full bg-emerald-200/60 sm:block" />
                                <span>Buy smart. Sell easy.</span>
                            </div>
                        </div>

                        {/* Right visual */}
                        <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
                            {/* Main visual card */}
                            <div className="relative rounded-[30px] border border-white/20 bg-white/10 p-5 shadow-2xl shadow-emerald-950/20 backdrop-blur-md sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-emerald-100/80">
                                            Welcome to
                                        </p>
                                        <h3 className="mt-1 text-xl font-extrabold text-white">
                                            Bechedaw
                                        </h3>
                                    </div>

                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white">
                                        <ShoppingBag className="h-5 w-5" />
                                    </div>
                                </div>

                                {/* Product-style visual tiles */}
                                <div className="mt-7 grid grid-cols-2 gap-3">
                                    <div className="flex aspect-square flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-4">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-300/20 text-amber-200">
                                            <ShoppingBag className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-white">
                                                Discover
                                            </p>
                                            <p className="mt-1 text-xs text-emerald-100/70">
                                                Find great deals
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex aspect-square flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-4">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-300/20 text-sky-200">
                                            <Store className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-white">
                                                Sell
                                            </p>
                                            <p className="mt-1 text-xs text-emerald-100/70">
                                                Give items new life
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom highlight */}
                                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-emerald-950/20 p-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-300/20 text-emerald-200">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white">
                                            Better Deals. Smarter Choices.
                                        </p>
                                        <p className="mt-1 text-xs text-emerald-100/70">
                                            All in one community marketplace.
                                        </p>
                                    </div>
                                </div>

                                {/* Floating badge */}
                                <div className="absolute -right-3 -top-4 flex items-center gap-2 rounded-xl border border-white/30 bg-white px-3 py-2.5 shadow-xl sm:-right-5">
                                    <BadgeCheck className="h-5 w-5 text-emerald-600" />
                                    <span className="text-xs font-bold text-zinc-800">
                                        Community Driven
                                    </span>
                                </div>
                            </div>

                            {/* Decorative glow */}
                            <div className="pointer-events-none absolute -inset-5 -z-10 rounded-full bg-emerald-300/20 blur-3xl" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
