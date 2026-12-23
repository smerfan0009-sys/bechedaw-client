"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { toast } from "@/lib/toast";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useRef } from "react";

export default function ContactPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let mounted = true;

    const fetchContent = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiRequest<{ content: string }>("/contact");

        if (mounted) {
          // Content is loaded but we render a default UI below
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load contact content"
          );
          toast.error("Failed to load contact page. Please try again.");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;

    const formData = new FormData(formRef.current);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const subject = formData.get("subject") as string;
    const message = formData.get("message") as string;

    setLoading(true);
    setError(null);

    try {
      await apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });

      setSuccess("Message sent successfully!");
      formRef.current!.reset();
      toast.success("Your message has been sent. We'll get back to you soon!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send message"
      );
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="py-12 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Contact Us</h1>

      {success && (
        <div className="mb-6 p-4 bg-green-100 rounded border border-green-400/25 text-green-800">
          {success}
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Name
          </label>
          <input
            type="text"
            name="name"
            required
            className="w-full rounded-lg border-border px-3 py-2 text-focusring focus-visible:border-primary focus-visible:ring-primary/20"
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">
            Email
          </label>
          <input
            type="email"
            name="email"
            required
            className="w-full rounded-lg border-border px-3 py-2 text-focusring focus-visible:border-primary focus-visible:ring-primary/20"
            placeholder="your@email.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">
            Subject
          </label>
          <input
            type="text"
            name="subject"
            required
            className="w-full rounded-lg border-border px-3 py-2 text-focusring focus-visible:border-primary focus-visible:ring-primary/20"
            placeholder="Subject"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Message
          </label>
          <textarea
            name="message"
            rows={4}
            required
            className="w-full rounded-lg border-border resize-none px-3 py-2 text-focusring focus-visible:border-primary focus-visible:ring-primary/20"
            placeholder="Your message..."
          ></textarea>
        </div>

        <Button type="submit" className="w-full">
          Send Message
        </Button>
      </form>
    </div>
  );
}