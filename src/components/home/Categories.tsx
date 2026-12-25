
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  ArrowRight,
  ArrowUpRight,
  Shapes,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchPublicCategories,
  type CategoryItem,
} from "@/lib/public-categories";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

const gridClass =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8";

function CategoryImage({
  image,
  name,
}: {
  image?: string;
  name: string;
}) {
  const [failed, setFailed] = useState(false);

  const usable =
    typeof image === "string" &&
    (/^https?:\/\//i.test(image) || image.startsWith("/"));

  return (
    <div className="relative size-full overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-slate-100 dark:from-emerald-950/40 dark:to-slate-900">
      {usable && !failed ? (
        <Image
          src={image as string}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 45vw, (max-width: 1280px) 22vw, 12vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-white/80 text-emerald-700 shadow-sm dark:bg-emerald-900/50 dark:text-emerald-300">
            <Shapes className="size-8" strokeWidth={1.5} aria-label={name} />
          </div>
        </div>
      )}

      {/* Subtle image overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  );
}

function CategorySkeleton() {
  return (
    <div className={gridClass} aria-label="Loading categories" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="rounded-3xl border border-slate-200/70 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <Skeleton className="mx-auto mt-4 h-4 w-3/4" />
          <Skeleton className="mx-auto mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export default function CategorySection() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const { categories: data, failed } =
          await fetchPublicCategories(controller.signal);

        if (controller.signal.aborted) return;

        setCategories(data.filter((category) => category.isActive !== false));
        setError(failed);
      } catch {
        if (controller.signal.aborted) return;

        setCategories([]);
        setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setLoading(true);
    setError(false);
    setAttempt((value) => value + 1);
  }

  return (
    <div className={font.className}>
      <section className="relative mx-auto max-w-[1600px] overflow-hidden px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-10 size-72 rounded-full bg-emerald-100/40 blur-3xl dark:bg-emerald-900/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 bottom-0 size-80 rounded-full bg-teal-100/40 blur-3xl dark:bg-teal-900/10"
        />

        <div className="relative">
          {/* Section header */}
          <header className="mb-9 flex flex-col justify-between gap-6 sm:mb-11 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Sparkles className="size-3.5" />
                Discover something new
              </div>

              <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#183b32] sm:text-4xl lg:text-[2.7rem] dark:text-white">
                Explore by{" "}
                <span className="text-emerald-700 dark:text-emerald-400">
                  category
                </span>
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-400">
                From everyday essentials to hidden gems, discover great finds
                across all your favorite categories.
              </p>
            </div>

            <Link
              href="/listings"
              className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-emerald-700/20 bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-700 hover:bg-emerald-700 hover:text-white hover:shadow-lg hover:shadow-emerald-900/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:border-emerald-700/40 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-700 dark:hover:text-white"
            >
              Browse everything
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </header>

          {/* Categories */}
          <div>
            {loading ? (
              <CategorySkeleton />
            ) : error ? (
              <div
                role="alert"
                className="rounded-3xl border border-red-200 bg-white px-6 py-12 text-center shadow-sm dark:border-red-900/50 dark:bg-slate-900"
              >
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <Shapes className="size-7" />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
                  Couldn’t load categories
                </h3>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Something went wrong while fetching categories.
                </p>

                <Button
                  className="mt-5 rounded-full bg-emerald-700 px-6 hover:bg-emerald-800"
                  onClick={retry}
                >
                  Try again
                </Button>
              </div>
            ) : categories.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900/60">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Shapes className="size-7" />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
                  No categories available yet
                </h3>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Check back soon to explore available categories.
                </p>
              </div>
            ) : (
              <div className={gridClass}>
                {categories.map((category, index) => (
                  <Link
                    key={category._id}
                    href={
                      "/listings?categoryId=" +
                      encodeURIComponent(category._id)
                    }
                    className="group relative min-w-0 rounded-3xl border border-slate-200/80 bg-white p-3 shadow-[0_3px_15px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-300 hover:shadow-[0_16px_35px_rgba(16,96,71,0.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800 dark:hover:shadow-emerald-950/30"
                    style={{
                      animationDelay: `${index * 45}ms`,
                    }}
                  >
                    {/* Image */}
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
                      <CategoryImage
                        image={category.image}
                        name={category.name}
                      />

                      {/* Floating arrow */}
                      <div className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white/95 text-emerald-800 opacity-0 shadow-md transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-slate-950/90 dark:text-emerald-300 max-xl:opacity-100">
                        <ArrowUpRight className="size-4" />
                      </div>
                    </div>

                    {/* Category details */}
                    <div className="px-1 pb-1 pt-3">
                      <h3 className="min-h-10 text-center text-sm font-bold leading-5 text-slate-800 transition-colors duration-300 group-hover:text-emerald-700 sm:text-[0.925rem] dark:text-slate-100 dark:group-hover:text-emerald-400">
                        {category.name}
                      </h3>

                      {category.listingCount !== undefined && (
                        <div className="mt-2 flex justify-center">
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors duration-300 group-hover:bg-emerald-50 group-hover:text-emerald-800 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-emerald-950/60 dark:group-hover:text-emerald-300">
                            {category.listingCount}{" "}
                            {category.listingCount === 1
                              ? "listing"
                              : "listings"}
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
