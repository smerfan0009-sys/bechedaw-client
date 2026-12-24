"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { toast } from "@/lib/toast";
import { usePathname, useSearchParams } from "next/navigation";

export default function AboutPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchContent = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiRequest<{ content: string }>("/about");

        if (mounted) {
          setContent(data.content);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load about content"
          );
          toast.error("Failed to load about page. Please try again.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchContent();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="w-64 h-48 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => window.location.reload()} />;
  }

  if (!content) {
    return (
      <div className="py-12 text-center">
        <h1 className="text-3xl font-bold mb-6">About Bechedaw</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Welcome to Bechedaw! We&apos;re a marketplace for pre-owned goods.
        </p>
      </div>
    );
  }

  return (
    <div className="py-12 max-w-3xl mx-auto">
      <Card>
        <CardContent>
          <CardTitle className="text-2xl font-bold mb-4">About Us</CardTitle>
          <div dangerouslySetInnerHTML={{ __html: content }} />
        </CardContent>
      </Card>
    </div>
  );
}