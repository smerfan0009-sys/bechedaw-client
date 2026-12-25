
"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { apiRequest, apiRequestWithMeta } from "@/lib/api";
import { getApiErrorMessage, toast } from "@/lib/toast";

type Review = {
  _id: string;
  reviewerName?: string;
  listingTitle?: string;
  rating: number;
  comment?: string;
  createdAt?: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  pages: number;
};

function reviewDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString();
}

const buttonClass =
  "rounded-md border px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [meta, setMeta] = useState<Pagination | null>(null);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Review | null>(null);
  const [processing, setProcessing] = useState(false);

  const submitting = useRef(false);

  useEffect(() => {
    let active = true;

    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (search) {
      query.set("search", search);
    }

    const endpoint = `/admin/reviews?${query}`;

    apiRequestWithMeta<Review[]>(endpoint)
      .then((result) => {
        if (!active) return;

        setReviews(result.data);
        setMeta(result.meta ?? null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(err, "Could not load reviews."),
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, search, refresh]);

  function startLoad() {
    setLoading(true);
    setError("");
  }

  async function removeReview() {
    if (!selected || submitting.current) return;

    submitting.current = true;
    setProcessing(true);

    try {
      await apiRequest<{ _id: string }>(
        `/admin/reviews/${encodeURIComponent(selected._id)}`,
        { method: "DELETE" },
      );

      toast.success("Review deleted.");

      setSelected(null);
      startLoad();

      if (reviews.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setRefresh((value) => value + 1);
      }
    } catch (err) {
      toast.fromApiError(err, {
        fallback: "Could not delete the review.",
      });
    } finally {
      submitting.current = false;
      setProcessing(false);
    }
  }

  return (
    <main className="space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Review management
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Inspect and moderate marketplace reviews.
        </p>
      </header>

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          startLoad();
          setSearch(draft.trim());
          setPage(1);
          setRefresh((value) => value + 1);
        }}
      >
        <input
          aria-label="Search reviews"
          placeholder="Search reviewer, listing or comment"
          className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 text-sm"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />

        <button className={buttonClass} type="submit">
          Search
        </button>
      </form>

      {loading ? (
        <div
          role="status"
          className="space-y-3"
          aria-label="Loading reviews"
        >
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-lg border p-4">
          <p>{error}</p>

          <button
            className={buttonClass + " mt-3"}
            onClick={() => {
              startLoad();
              setRefresh((value) => value + 1);
            }}
          >
            Retry
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <p className="rounded-lg border p-8 text-center text-muted-foreground">
          No reviews found.
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="rounded-lg border bg-card p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold">
                    {review.reviewerName || "Unknown reviewer"}
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    {review.listingTitle || "Listing unavailable"} ·{" "}
                    {reviewDate(review.createdAt)}
                  </p>
                </div>

                <button
                  className={buttonClass + " text-destructive"}
                  onClick={() => setSelected(review)}
                >
                  Delete review
                </button>
              </div>

              <p className="mt-3 text-sm font-medium">
                Rating {review.rating} / 5
              </p>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {review.comment || "No comment."}
              </p>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && meta && (
        <nav
          aria-label="Review pagination"
          className="flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          <span>
            Page {page} of {Math.max(1, meta.pages)} · {meta.total} reviews
          </span>

          <div className="flex gap-2">
            <button
              className={buttonClass}
              disabled={page <= 1}
              onClick={() => {
                startLoad();
                setPage(page - 1);
              }}
            >
              Previous
            </button>

            <button
              className={buttonClass}
              disabled={page >= meta.pages}
              onClick={() => {
                startLoad();
                setPage(page + 1);
              }}
            >
              Next
            </button>
          </div>
        </nav>
      )}

      <AlertDialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open && !submitting.current) {
            setSelected(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete this review?
            </AlertDialogTitle>

            <AlertDialogDescription>
              This will permanently remove the review by{" "}
              {selected?.reviewerName || "this reviewer"}.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <button
              className={buttonClass}
              disabled={processing}
              onClick={() => setSelected(null)}
            >
              Cancel
            </button>

            <button
              className={buttonClass + " bg-destructive text-white"}
              disabled={processing}
              onClick={removeReview}
            >
              {processing ? "Deleting…" : "Delete review"}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
