"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ArrowRight, Shapes } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import type { Category } from "@/hooks/useCategories";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

// Backend theke listing count er field er naam onno hole ekhane change koro
type CategoryItem = Category & { listingCount?: number };

const gridClass =
  "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 xl:grid-cols-8";
const cardClass = "flex flex-col items-center text-center";

function CategoryImage({ image, name }: { image?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const usable = image && (/^https?:\/\//i.test(image) || image.startsWith("/"));

  return (
    <div className="relative size-full overflow-hidden bg-muted">
      {usable && !failed ? (
        <Image
          src={image}
          alt=""
          fill
          unoptimized
          sizes="144px"
          className="object-cover transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <Shapes className="size-8" aria-label={name} />
        </div>
      )}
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

    apiRequest<CategoryItem[]>("/categories", { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setCategories(data.filter((c) => c.isActive !== false));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setLoading(true);
    setError(false);
    setAttempt((value) => value + 1);
  }

  return (
    <div className={font.className}>
      <section className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 md:py-14">
        <header>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1c332e] sm:text-4xl dark:text-foreground">
            Explore by category
          </h2>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-lg text-[#6b7773] dark:text-muted-foreground">
              Your next great find is just around the corner.
            </p>
            <Link
              href="/listings"
              className="group flex items-center gap-2 rounded-full border border-[#0f766e]/30 px-5 py-2.5 font-bold text-[#0f766e] transition-colors hover:border-[#0f766e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e] dark:text-teal-400"
            >
              Browse everything
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </header>

        <div className="mt-10">
          {loading ? (
            <div className={gridClass} aria-label="Loading categories" aria-busy="true">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className={cardClass}>
                  <Skeleton className="aspect-square w-full max-w-36 rounded-tl-[35%] rounded-br-[35%] rounded-tr-2xl rounded-bl-2xl" />
                  <Skeleton className="mt-4 h-4 w-20" />
                  <Skeleton className="mt-3 h-3 w-14" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="rounded-3xl border p-8 text-center">
              <h2 className="font-semibold">Couldn’t load categories</h2>
              <Button className="mt-4" onClick={retry}>Retry</Button>
            </div>
          ) : categories.length === 0 ? (
            <p className="rounded-3xl border p-8 text-center">
              No categories available yet.
            </p>
          ) : (
            <div className={gridClass}>
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={"/listings?categoryId=" + encodeURIComponent(category._id)}
                  className={`${cardClass} group rounded-2xl py-2 focus-visible:outline-2 focus-visible:outline-[#0f766e]`}
                >
                  <div className="aspect-square w-full max-w-36 overflow-hidden rounded-tl-[35%] rounded-br-[35%] rounded-tr-2xl rounded-bl-2xl transition-all duration-500 group-hover:-translate-y-1 group-hover:rounded-tl-2xl group-hover:rounded-br-2xl group-hover:rounded-tr-[35%] group-hover:rounded-bl-[35%] group-hover:shadow-xl motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    <CategoryImage key={category.image} image={category.image} name={category.name} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1c332e] transition-colors group-hover:text-[#0f766e] dark:group-hover:text-teal-400 dark:text-foreground">
                    {category.name}
                  </h3>
                  {category.listingCount !== undefined && (
                    <p className="mt-1 text-sm text-[#6b7773] dark:text-muted-foreground">
                      {category.listingCount} {category.listingCount === 1 ? "listing" : "listings"}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}