"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    ArrowRight,
    ArrowUpRight,
    Armchair,
    BookOpen,
    CarFront,
    Guitar,
    House,
    Laptop,
    Refrigerator,
    Shapes,
    Shirt,
    Smartphone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface Category {
    _id: string;
    name: string;
    description?: string;
    image?: string;
    isActive?: boolean;
}

interface CategoryStyle {
    icon: LucideIcon;
    background: string;
    iconBackground: string;
    iconColor: string;
}

function getCategoryStyle(name: string): CategoryStyle {
    const value = name.toLowerCase();

    // Consistent primary-based background palette - all categories use
    // varying tints of the primary color for visual unity
    const primaryBg = "from-primary-100 via-primary-50 to-white dark:from-primary-900 dark:via-primary-800 dark:to-zinc-900";
    const primaryIconBg = "bg-primary-100 dark:bg-primary-900/50";
    const primaryIconColor = "text-primary-600 dark:text-primary-400";

    return {
        icon: Shapes,
        background: primaryBg,
        iconBackground: primaryIconBg,
        iconColor: primaryIconColor,
    };
}

export default function PopularCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadCategories() {
            try {
                const response = await apiRequest<
                    Category[] | { data: Category[] }
                >("/categories");

                const list = Array.isArray(response)
                    ? response
                    : response?.data ?? [];

                if (active) {
                    setCategories(
                        list
                            .filter((category) => category.isActive !== false)
                            .slice(0, 6)
                    );
                }
            } catch {
                if (active) setError(true);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadCategories();

        return () => {
            active = false;
        };
    }, []);

    return (
        <section className="relative overflow-hidden bg-[#f8faf9] py-20 transition-colors duration-300 dark:bg-zinc-950 sm:py-24 lg:py-28">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-primary/20 blur-[100px] dark:bg-primary/30" />
            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-secondary/20 blur-[100px] dark:bg-secondary/30" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section heading */}
                <div className="mb-12 flex flex-col justify-between gap-6 sm:mb-14 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold tracking-widest text-emerald-700 shadow-sm dark:border-emerald-900/60 dark:bg-zinc-900 dark:text-emerald-400">
                            <Shapes className="h-4 w-4" />
                            EXPLORE THE MARKETPLACE
                        </div>

                        <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-5xl">
                            Popular{" "}
                            <span className="text-emerald-600 dark:text-emerald-400">
                                Categories
                            </span>
                        </h2>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-500 dark:text-zinc-400 sm:text-base">
                            Find exactly what you are looking for. Explore
                            different categories and discover great deals
                            from our community.
                        </p>
                    </div>

                    <Link
                        href="/listings"
                        className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-bold text-zinc-700 shadow-sm transition-all hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400"
                    >
                        Browse All Listings
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {/* Loading skeleton */}
                {loading && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                key={index}
                                className="animate-pulse rounded-3xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="h-32 rounded-2xl bg-zinc-100 dark:bg-zinc-800 sm:h-36" />
                                <div className="mt-4 h-4 w-3/4 rounded bg-zinc-100 dark:bg-zinc-800" />
                                <div className="mt-3 h-3 w-1/2 rounded bg-zinc-100 dark:bg-zinc-800" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Error state */}
                {!loading && error && (
                    <div className="rounded-3xl border border-red-100 bg-white px-6 py-12 text-center dark:border-red-900/40 dark:bg-zinc-900">
                        <p className="font-semibold text-zinc-800 dark:text-zinc-100">
                            Couldn&apos;t load categories right now.
                        </p>
                        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                            Please refresh the page to try again.
                        </p>
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && categories.length === 0 && (
                    <div className="rounded-3xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
                        <Shapes className="mx-auto h-9 w-9 text-zinc-300 dark:text-zinc-600" />
                        <p className="mt-4 font-semibold text-zinc-700 dark:text-zinc-300">
                            No categories available yet.
                        </p>
                    </div>
                )}

                {/* Category cards */}
                {!loading && !error && categories.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                        {categories.map((category) => {
                            const style = getCategoryStyle(category.name);
                            const Icon = style.icon;

                            return (
                                <Link
                                    key={category._id}
                                    href={`/listings?categoryId=${encodeURIComponent(category._id)}`}
                                    className="group relative overflow-hidden rounded-[26px] border border-zinc-200/80 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800 dark:hover:shadow-emerald-950/20 sm:rounded-[30px] sm:p-3.5"
                                >
                                    {/* Visual area */}
                                    <div
                                        className={`relative flex h-32 items-center justify-center overflow-hidden rounded-[20px] bg-gradient-to-br ${style.background} sm:h-36`}
                                    >
                                        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border-[15px] border-white/40 transition-transform duration-500 group-hover:scale-125 dark:border-white/5" />

                                        <div className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-white/30 blur-xl dark:bg-white/5" />

                                        {/* Category image or icon */}
                                        {category.image ? (
                                            <div
                                                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                                                style={{
                                                    backgroundImage: `linear-gradient(to top, rgba(15,23,42,0.30), transparent 65%), url("${category.image}")`,
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className={`relative z-10 flex h-[76px] w-[76px] items-center justify-center rounded-[25px] ${style.iconBackground} ${style.iconColor} shadow-sm transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110`}
                                            >
                                                <Icon
                                                    className="h-10 w-10"
                                                    strokeWidth={1.6}
                                                />
                                            </div>
                                        )}

                                        {/* Explore badge */}
                                        <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-zinc-600 shadow-sm backdrop-blur transition-all duration-300 group-hover:bg-emerald-500 group-hover:text-white dark:bg-zinc-950/80 dark:text-zinc-300">
                                            <ArrowUpRight className="h-4 w-4" />
                                        </div>
                                    </div>

                                    {/* Category details */}
                                    <div className="px-1 pb-1 pt-4">
                                        <h3 className="truncate text-sm font-bold text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400 sm:text-base">
                                            {category.name}
                                        </h3>

                                        <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                                            {category.description ||
                                                "Explore available listings"}
                                        </p>

                                        <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                            Explore
                                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Bottom note */}
                <div className="mt-10 flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
                    <div className="flex -space-x-1">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-border bg-secondary dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            <Smartphone className="h-3.5 w-3.5" />
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-border bg-secondary dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            <BookOpen className="h-3.5 w-3.5" />
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-border bg-secondary dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            <House className="h-3.5 w-3.5" />
                        </span>
                    </div>

                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
                        Something for everyone, all in one marketplace.
                    </p>
                </div>
            </div>
        </section>
    );
}