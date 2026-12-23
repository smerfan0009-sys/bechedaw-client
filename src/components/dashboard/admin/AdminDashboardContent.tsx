"use client";

import Link from "next/link";
import { Users, Store, Package, ShoppingBag, Wallet } from "lucide-react";
import SharedStatusBadge from "@/components/shared/StatusBadge";
import StatCard from "@/components/dashboard/StatCard";
import type { ReactNode } from "react";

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

function record(value: unknown): Row {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? (value as Row)
    : {};
}

function rows(value: unknown, depth = 0): Row[] {
  if (Array.isArray(value)) return value.map(record);
  if (depth > 4) return [];

  const obj = record(value);

  for (const key of [
    "items",
    "results",
    "applications",
    "listings",
    "categories",
    "transactions",
    "data",
  ]) {
    if (Array.isArray(obj[key])) {
      return (obj[key] as unknown[]).map(record);
    }
  }

  for (const key of ["data", "result", "payload"]) {
    if (obj[key] && typeof obj[key] === "object") {
      const result = rows(obj[key], depth + 1);
      if (result.length > 0) return result;
    }
  }

  return [];
}

function label(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  const obj = record(value);

  return typeof obj.name === "string"
    ? obj.name
    : typeof obj.title === "string"
      ? obj.title
      : "—";
}

const card =
  "rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5";

const button =
  "inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50";

const links: { section: Section; title: string }[] = [
  { section: "users", title: "Users" },
  { section: "sellers", title: "Sellers" },
  { section: "listings", title: "Listings" },
  { section: "categories", title: "Categories" },
  { section: "orders", title: "Orders" },
  { section: "transactions", title: "Transactions" },
  { section: "reviews", title: "Reviews" },
];

function StatusBadge({ status }: { status: unknown }) {
  return <SharedStatusBadge status={typeof status === "string" ? status : "unknown"} />;
}

export default function AdminDashboardContent(props: {
  section: Section;
  data: unknown;
  loading: boolean;
  error: string;
  search: string;
  filter: string;
  page: number;
  setSearch: (value: string) => void;
  setFilter: (value: string) => void;
  setPage: (value: number) => void;
  retry: () => void;
  open: (action: Action) => void;
}) {
  const {
    section,
    data,
    loading,
    error,
    search,
    filter,
    page,
    setSearch,
    setFilter,
    setPage,
    retry,
    open,
  } = props;

  if (loading) {
    return (
      <div
        aria-label="Loading dashboard"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={card}>
            <div className="h-20 animate-pulse rounded-lg bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className={card}>
        <p className="text-sm text-destructive">{error}</p>
        <button className={button + " mt-3"} onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  if (section === "overview") {
    const metrics = record(data);

    const stats = [
      ["Users", "totalUsers"],
      ["Sellers", "totalSellers"],
      ["Listings", "totalListings"],
      ["Orders", "totalOrders"],
      ["Revenue", "revenue"],
    ];

    const list = (
      title: string,
      items: Row[],
      count: string,
    ): ReactNode => (
      <section className={card}>
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>

        {items.length ? (
          <ul className="mt-3 divide-y divide-border">
            {items.map((item, i) => (
              <li
                key={i}
                className="flex justify-between gap-3 py-3 text-sm"
              >
                <span>{label(item.name)}</span>
                <span className="text-muted-foreground">
                  {label(item[count])}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No data available.
          </p>
        )}
      </section>
    );

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map(([title, key], index) => (
            <StatCard key={key} title={title} value={typeof metrics[key] === "number" ? (metrics[key] as number).toLocaleString() : "—"} icon={[Users, Store, Package, ShoppingBag, Wallet][index]} />
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {list("Top categories", rows(metrics.topCategories), "listingCount")}
          {list("Active sellers", rows(metrics.activeSellers), "orderCount")}
        </div>

        <section className={card}>
          <h2 className="text-base font-semibold tracking-tight">
            Management
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {links.map((link) => (
              <Link
                key={link.section}
                className={button}
                href={"/dashboard/admin/" + link.section}
              >
                {link.title}
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const all = rows(data);

  const statuses = Array.from(
    new Set(
      all
        .map((r) => (typeof r.status === "string" ? r.status : ""))
        .filter(Boolean),
    ),
  );

  const filtered = all.filter((r) => {
    const matchesStatus = filter === "All" || r.status === filter;
    const matchesSearch = JSON.stringify(r)
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const paginated = filtered.slice(
    (current - 1) * pageSize,
    current * pageSize,
  );

  const renderSearchAndFilter = () => (
    <div className="mb-4 flex flex-wrap gap-3">
      <input
        aria-label="Search"
        placeholder="Search"
        className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      {statuses.length > 0 && (
        <select
          aria-label="Status"
          className={button + " bg-background"}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      )}
    </div>
  );

  const renderPagination = () => (
    <div className="mt-4 flex items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground">
        Page {current} of {pages}
      </span>

      <div className="flex gap-2">
        <button
          className={button}
          disabled={current <= 1}
          onClick={() => setPage(current - 1)}
        >
          Previous
        </button>

        <button
          className={button}
          disabled={current >= pages}
          onClick={() => setPage(current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );

  if (section === "users" || section === "orders" || section === "reviews") {
    let userColumns: [string, string][];

    if (section === "users") {
      userColumns = [
        ["Name", "name"],
        ["Email", "email"],
        ["Role", "role"],
        ["Account Status", "isBanned"],
        ["Created", "createdAt"],
        ["Actions", "__actions__"],
      ];
    } else if (section === "orders") {
      userColumns = [
        ["Order ID", "tranId"],
        ["Buyer", "buyerEmail"],
        ["Seller", "sellerEmail"],
        ["Amount", "amount"],
        ["Status", "status"],
        ["Date", "createdAt"],
        ["Actions", "__actions__"],
      ];
    } else {
      userColumns = [
        ["Reviewer", "reviewerName"],
        ["Rating", "rating"],
        ["Comment", "comment"],
        ["Related Listing", "listingTitle"],
        ["Date", "createdAt"],
        ["Actions", "__actions__"],
      ];
    }

    return (
      <section className={card}>
        {renderSearchAndFilter()}

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
              <tr>
                {userColumns.map(([title]) => (
                  <th key={title} className="px-3 py-3 font-medium">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paginated.map((r, i) => {
                const id =
                  typeof r._id === "string"
                    ? r._id
                    : typeof r.id === "string"
                      ? r.id
                      : "";

                return (
                  <tr
                    key={id || i}
                    className="border-b border-border last:border-0"
                  >
                    {userColumns.map(([title, key]) => {
                      if (key === "__actions__") {
                        if (section === "users") {
                          return (
                            <td key={title} className="px-3 py-3">
                              {id && (
                                <div className="flex flex-wrap gap-2">
                                  {r.isBanned !== true ? (
                                    <button
                                      className={button}
                                      onClick={() =>
                                        open({
                                          label: "Ban user",
                                          path: `/admin/users/${encodeURIComponent(id)}/ban`,
                                          method: "PATCH",
                                        })
                                      }
                                    >
                                      Ban
                                    </button>
                                  ) : (
                                    <button
                                      className={button}
                                      onClick={() =>
                                        open({
                                          label: "Unban user",
                                          path: `/admin/users/${encodeURIComponent(id)}/unban`,
                                          method: "PATCH",
                                        })
                                      }
                                    >
                                      Unban
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          );
                        }

                        if (section === "orders") {
                          return (
                            <td key={title} className="px-3 py-3">
                              {id &&
                                r.status !== "delivered" &&
                                r.status !== "refunded" &&
                                typeof r.refundId !== "string" && (
                                  <button
                                    className={button}
                                    onClick={() =>
                                      open({
                                        label: "Issue refund",
                                        path: `/admin/orders/${encodeURIComponent(id)}/refund`,
                                        method: "POST",
                                      })
                                    }
                                  >
                                    Refund
                                  </button>
                                )}

                              {typeof r.refundId === "string" && (
                                <span className="text-sm text-muted-foreground">
                                  Refund Pending
                                </span>
                              )}
                            </td>
                          );
                        }

                        return (
                          <td key={title} className="px-3 py-3">
                            {id && (
                              <button
                                className={button}
                                onClick={() =>
                                  open({
                                    label: "Remove review",
                                    path: `/admin/reviews/${encodeURIComponent(id)}`,
                                    method: "DELETE",
                                  })
                                }
                              >
                                Remove
                              </button>
                            )}
                          </td>
                        );
                      }

                      return (
                        <td key={title} className="px-3 py-3">
                          {key === "status" ? (
                            <StatusBadge status={r[key]} />
                          ) : typeof r[key] === "boolean" ? (
                            r[key] ? "Yes" : "No"
                          ) : (
                            label(r[key])
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!filtered.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No results found.
          </p>
        )}

        {renderPagination()}
      </section>
    );
  }

  const columns: [string, string][] =
    section === "categories"
      ? [
        ["Name", "name"],
        ["Slug", "slug"],
        ["Active", "isActive"],
      ]
      : section === "sellers"
        ? [
          ["Applicant", "user"],
          ["Business", "businessName"],
          ["Status", "status"],
        ]
        : section === "listings"
          ? [
            ["Title", "title"],
            ["Price", "price"],
            ["Status", "status"],
          ]
          : [
            ["Reference", "tranId"],
            ["Amount", "amount"],
            ["Status", "status"],
          ];

  const hasActions =
    section === "categories" ||
    section === "sellers" ||
    section === "listings";

  return (
    <section className={card}>
      {renderSearchAndFilter()}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-muted-foreground">
            <tr>
              {columns.map(([title]) => (
                <th key={title} className="px-3 py-3 font-medium">
                  {title}
                </th>
              ))}

              {hasActions && (
                <th className="px-3 py-3 font-medium">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>
            {paginated.map((r, i) => {
              const id =
                typeof r._id === "string"
                  ? r._id
                  : typeof r.id === "string"
                    ? r.id
                    : "";

              const slug = typeof r.slug === "string" ? r.slug : "";

              return (
                <tr
                  key={id || slug || i}
                  className="border-b border-border last:border-0"
                >
                  {columns.map(([title, key]) => (
                    <td key={title} className="px-3 py-3">
                      {key === "status" ? (
                        <StatusBadge status={r[key]} />
                      ) : typeof r[key] === "boolean" ? (
                        r[key] ? "Yes" : "No"
                      ) : key === "price" && typeof r[key] === "number" ? (
                        `৳${r[key].toLocaleString()}`
                      ) : (
                        label(r[key])
                      )}
                    </td>
                  ))}

                  {section === "categories" && (
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          className={button}
                          onClick={() =>
                            open({
                              label: "Edit category",
                              path: `/categories/${encodeURIComponent(slug)}`,
                              method: "PUT",
                              category: r,
                            })
                          }
                        >
                          Edit
                        </button>

                        <button
                          className={button}
                          onClick={() =>
                            open({
                              label: "Delete category",
                              path: `/categories/${encodeURIComponent(slug)}`,
                              method: "DELETE",
                            })
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}

                  {section === "sellers" && (
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        {id && r.status === "pending" && (
                          <>
                            <button
                              className={button}
                              onClick={() =>
                                open({
                                  label: "Approve application",
                                  path: `/seller-applications/${encodeURIComponent(id)}/approve`,
                                  method: "PATCH",
                                })
                              }
                            >
                              Approve
                            </button>

                            <button
                              className={button}
                              onClick={() =>
                                open({
                                  label: "Reject application",
                                  path: `/seller-applications/${encodeURIComponent(id)}/reject`,
                                  method: "PATCH",
                                  reason: true,
                                })
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}

                  {section === "listings" && (
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        {id && r.status === "pending" && (
                          <>
                            <button
                              className={button}
                              onClick={() =>
                                open({
                                  label: "Approve listing",
                                  path: `/listings/${encodeURIComponent(id)}/moderation`,
                                  method: "PATCH",
                                  listingStatus: "approved",
                                })
                              }
                            >
                              Approve
                            </button>

                            <button
                              className={button}
                              onClick={() =>
                                open({
                                  label: "Reject listing",
                                  path: `/listings/${encodeURIComponent(id)}/moderation`,
                                  method: "PATCH",
                                  reason: true,
                                  listingStatus: "rejected",
                                })
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {r.status === "approved" && (
                          <span className="text-sm text-green-600">
                            Approved
                          </span>
                        )}

                        {r.status === "rejected" && (
                          <span className="text-sm text-destructive">
                            Rejected
                          </span>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!filtered.length && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No results found.
        </p>
      )}

      {renderPagination()}
    </section>
  );
}