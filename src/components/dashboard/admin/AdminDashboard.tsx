"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import AdminDashboardContent from "./AdminDashboardContent";

type Section =
  | "overview"
  | "users"
  | "sellers"
  | "listings"
  | "categories"
  | "orders"
  | "transactions"
  | "reviews";

type Row = Record<string, unknown>;

type Action = {
  label: string;
  path: string;
  method: string;
  category?: Row;
  reason?: boolean;
  listingStatus?: "approved" | "rejected";
};

const endpoints: Partial<Record<Section, string>> = {
  overview: "/analytics/admin/metrics",
  sellers: "/seller-applications",
  listings: "/listings/admin/all",
  categories: "/categories",
  transactions: "/payments/admin/all",
  users: "/admin/users",
  orders: "/admin/orders",
  reviews: "/admin/reviews",
};

const titles: Record<Section, string> = {
  overview: "Overview & Analytics",
  users: "Manage Users",
  sellers: "Manage Sellers",
  listings: "Manage Listings",
  categories: "Manage Categories",
  orders: "Manage Orders",
  transactions: "Manage Transactions",
  reviews: "Manage Reviews",
};

const button =
  "rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50";

export default function AdminDashboard({
  section,
}: {
  section: Section;
}) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [action, setAction] = useState<Action | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState("");
  const [reason, setReason] = useState("");

  const [busy, setBusy] = useState(false);

  const router = useRouter();

  // Load section data
  useEffect(() => {
    let active = true;

    const endpoint = endpoints[section];

    queueMicrotask(() => {
      if (active) {
        setLoading(true);
        setError("");
        setData(null);
      }
    });

    if (!endpoint) {
      queueMicrotask(() => {
        if (active) setLoading(false);
      });

      return () => {
        active = false;
      };
    }

    apiRequest<unknown>(endpoint)
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!active) return;

        const errMsg =
          err instanceof Error
            ? err.message
            : "Unable to load data.";

        if (err instanceof Error && err.message.includes("403")) {
          toast.error(
            "Insufficient permissions to access admin dashboard.",
          );
          router.replace("/unauthorized");
        } else if (
          err instanceof Error &&
          err.message.includes("401")
        ) {
          toast.error("Session expired. Please log in again.");
          router.replace("/auth/login");
        } else {
          toast.error(errMsg);
          setError(errMsg);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [section, revision, router]);

  // Open action modal
  function open(next: Action) {
    setName(String(next.category?.name ?? ""));
    setSlug(String(next.category?.slug ?? ""));
    setImage(String(next.category?.image ?? ""));
    setReason("");
    setAction(next);
  }

  // Submit admin action
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!action || busy) return;

    if (action.reason && !reason.trim()) {
      toast.error("Please provide a reason.");
      return;
    }

    setBusy(true);

    try {
      let body: Record<string, unknown> | undefined;

      // Listing moderation
      if (action.listingStatus === "approved") {
        body = {
          status: "approved",
        };
      } else if (action.listingStatus === "rejected") {
        body = {
          status: "rejected",
          rejectionReason: reason.trim(),
        };
      }

      // Category create/update
      else if (
        action.category ||
        action.label === "Create category"
      ) {
        body = {
          name: name.trim(),
          slug: slug.trim(),
          image: image.trim(),
        };
      }

      // Other actions requiring a reason
      else if (action.reason) {
        body = {
          reason: reason.trim(),
        };
      }

      await apiRequest(action.path, {
        method: action.method,
        ...(body
          ? {
            body: JSON.stringify(body),
          }
          : {}),
      });

      toast.success(
        action.listingStatus === "approved"
          ? "Listing approved successfully."
          : action.listingStatus === "rejected"
            ? "Listing rejected successfully."
            : "Action completed successfully.",
      );

      setAction(null);
      setReason("");
      setRevision((value) => value + 1);
      setPage(1);
    } catch (err) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "Action failed.";

      toast.error(errMsg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Dashboard heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {titles[section]}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Admin dashboard
          </p>
        </div>

        {section === "categories" && (
          <button
            className={button}
            onClick={() =>
              open({
                label: "Create category",
                path: "/categories",
                method: "POST",
              })
            }
          >
            Create category
          </button>
        )}
      </div>

      {/* Action modal */}
      {action && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={action.label}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6"
          >
            <form onSubmit={submit} className="space-y-4">
              <h2 className="text-lg font-semibold">
                {action.label}
              </h2>

              {/* Category fields */}
              {(action.category ||
                action.label === "Create category") && (
                  <>
                    <label className="block text-sm">
                      Name
                      <input
                        required
                        className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 focus-visible:outline-2 focus-visible:outline-ring"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>

                    <label className="block text-sm">
                      Slug
                      <input
                        required
                        className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 focus-visible:outline-2 focus-visible:outline-ring"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                      />
                    </label>

                    <label className="block text-sm">
                      Image URL
                      <input
                        className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 focus-visible:outline-2 focus-visible:outline-ring"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                      />
                    </label>
                  </>
                )}

              {/* Rejection reason */}
              {action.reason && (
                <label className="block text-sm">
                  Reason
                  <textarea
                    required
                    minLength={3}
                    maxLength={1000}
                    rows={4}
                    placeholder="Enter the reason..."
                    className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 focus-visible:outline-2 focus-visible:outline-ring"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>
              )}

              {/* Confirmation */}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  className={button}
                  onClick={() => setAction(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    busy ||
                    (action.reason && reason.trim().length < 3)
                  }
                  className={button}
                >
                  {busy ? "Processing…" : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dashboard content */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <AdminDashboardContent
          section={section}
          data={data}
          loading={loading}
          error={error}
          search={search}
          filter={filter}
          page={page}
          setSearch={setSearch}
          setFilter={setFilter}
          setPage={setPage}
          retry={() => setRevision((value) => value + 1)}
          open={open}
        />
      </div>
    </div>
  );
}