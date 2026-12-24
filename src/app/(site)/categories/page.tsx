"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, Grid2X2, Search, Shapes, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import type { Category } from "@/hooks/useCategories";

function CategoryImage({ image, name }: { image?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const usable = image && (/^https?:\/\//i.test(image) || image.startsWith("/"));

  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
      {usable && !failed ? (
        <Image
          src={image}
          alt={name}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <Shapes className="size-10" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiRequest<Category[]>("/categories", { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setCategories(data.filter((category) => category.isActive !== false));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [attempt]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return categories.filter((category) => category.name.toLowerCase().includes(term));
  }, [categories, query]);

  function retry() {
    setLoading(true);
    setError(false);
    setAttempt((value) => value + 1);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-gradient-to-b from-muted/40 via-background to-background">
        <div className="container mx-auto px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <header className="border-b border-border/60 pb-8">
            <Badge variant="secondary" className="mb-4 gap-1.5">
              <Sparkles className="size-3.5" /> Marketplace
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Browse Categories</h1>
            <p className="mt-2 text-muted-foreground">Explore the marketplace by category and find what you need.</p>
          </header>

          <div className="relative my-6 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search categories"
              placeholder="Search categories..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading categories" aria-busy="true">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-xl border bg-card">
                  <Skeleton className="aspect-[16/9] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="rounded-xl border bg-card p-8 text-center">
              <h2 className="font-semibold">Couldn’t load categories</h2>
              <p className="mt-2 text-sm text-muted-foreground">Please try again.</p>
              <Button className="mt-4" onClick={retry}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border bg-card p-8 text-center">
              <Grid2X2 className="mx-auto mb-3 size-8 text-muted-foreground" />
              <h2 className="font-semibold">{query.trim() ? "No matching categories" : "No categories available"}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {query.trim() ? "Try a different search." : "Categories will appear here when available."}
              </p>
              {query.trim() && <Button variant="outline" className="mt-4" onClick={() => setQuery("")}>Clear search</Button>}
            </div>
          ) : (
            <motion.div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              initial="hidden"
              animate="visible"
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
            >
              {filtered.map((category) => (
                <motion.div
                  key={category._id}
                  variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }}
                  whileHover={{ y: -3 }}
                >
                  <Link
                    href={"/listings?categoryId=" + encodeURIComponent(category._id)}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <CategoryImage key={category.image} image={category.image} name={category.name} />
                    <div className="flex flex-1 items-start justify-between gap-3 p-5">
                      <div>
                        <h2 className="font-semibold tracking-tight">{category.name}</h2>
                        {category.description && <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>}
                      </div>
                      <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}

