
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Notification = {
  _id: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string | Date;
};

type TabMode = "all" | "unread" | "read";

type NotificationsPayload = {
  notifications: Notification[];
  unreadCount?: number;
  pages?: number;
  meta?: {
    pages?: number;
  };
};

const LIMIT = 20;

function subscribeNoop() {
  return () => { };
}

function useHasHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

// All requests use the centralized API helper.
// Production requests therefore go through the Next.js same-origin proxy.
async function api<T>(
  path: string,
  fallback: string,
  init?: RequestInit
): Promise<T> {
  try {
    return await apiRequest<T>(`/notifications${path}`, {
      ...init,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error(fallback);
  }
}

async function fetchNotifications(
  page: number,
  mode: TabMode,
  signal?: AbortSignal
) {
  const result = await api<
    NotificationsPayload | { data?: NotificationsPayload }
  >(
    `?unreadOnly=${mode === "unread"}&page=${page}&limit=${LIMIT}`,
    "Failed to load notifications",
    { signal }
  );

  // apiRequest normally returns response.data.
  // This also supports an additionally nested data property.
  const data =
    (result as { data?: NotificationsPayload }).data ??
    (result as NotificationsPayload);

  if (!data || !Array.isArray(data.notifications)) {
    throw new Error("Invalid notifications response");
  }

  const items = data.notifications;

  return {
    items,
    unreadCount:
      data.unreadCount ?? items.filter((n) => !n.isRead).length,
    pages:
      data.pages ??
      data.meta?.pages ??
      (items.length === LIMIT ? page + 1 : page),
  };
}

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong";

function formatDate(value: string | Date) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  const minutes = Math.floor(
    Math.max(0, Date.now() - date.getTime()) / 60000
  );

  if (minutes >= 1440) {
    return `${Math.floor(minutes / 1440)}d ago`;
  }

  if (minutes >= 60) {
    return `${Math.floor(minutes / 60)}h ago`;
  }

  return minutes > 0 ? `${minutes}m ago` : "just now";
}

function dayGroup(value: string | Date) {
  const day = new Date(value).toDateString();

  if (day === new Date().toDateString()) {
    return "Today";
  }

  if (
    day === new Date(Date.now() - 86400000).toDateString()
  ) {
    return "Yesterday";
  }

  return "Earlier";
}

export default function NotificationsPage() {
  const { user, isPending } = useAuth();

  const hasHydrated = useHasHydrated();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState<TabMode>("all");
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Notification | null>(null);

  // Track the user whose notification data is currently displayed.
  // This prevents one user's cached notifications from appearing
  // briefly after switching accounts.
  const [loadedForUserId, setLoadedForUserId] =
    useState<string | null>(null);

  useEffect(() => {
    // Do not call protected endpoints until the client has hydrated
    // and BetterAuth has finished resolving the session.
    if (!hasHydrated || isPending || !user?.id) {
      return;
    }

    const controller = new AbortController();

    fetchNotifications(page, mode, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setNotifications(data.items);
        setUnreadCount(data.unreadCount);
        setPages(data.pages);
        setLoadedForUserId(user.id);
        setError("");
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        setError(errorText(err));
        setLoadedForUserId(user.id);
      })
      .finally(() => {
        if (controller.signal.aborted) return;

        setLoading(false);
        setRefreshing(false);
      });

    return () => controller.abort();
  }, [hasHydrated, isPending, user?.id, page, mode, reloadKey]);

  const refresh = () => {
    if (!user?.id || isPending) return;

    setRefreshing(true);
    setReloadKey((key) => key + 1);
  };

  const markAsRead = async (id: string) => {
    if (!user?.id || isPending) return;

    try {
      await api(`/${id}/read`, "Failed to mark as read", {
        method: "PATCH",
      });

      setNotifications((list) =>
        list.map((n) =>
          n._id === id ? { ...n, isRead: true } : n
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));

      toast.success("Notification marked as read");
    } catch (err) {
      toast.error(
        "Failed to mark notification as read",
        errorText(err)
      );
    }
  };

  const markAllAsRead = async () => {
    if (!user?.id || isPending) return;

    setMarkingAll(true);

    try {
      await api("/read-all", "Failed to mark all as read", {
        method: "PATCH",
      });

      setNotifications((list) =>
        list.map((n) => ({ ...n, isRead: true }))
      );

      setUnreadCount(0);

      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error(
        "Failed to mark all as read",
        errorText(err)
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const confirmDelete = async () => {
    const target = deleteTarget;

    if (!target || !user?.id || isPending) return;

    setDeleteTarget(null);

    try {
      await api(`/${target._id}`, "Failed to delete notification", {
        method: "DELETE",
      });

      setNotifications((list) =>
        list.filter((n) => n._id !== target._id)
      );

      if (!target.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }

      toast.success("Notification deleted");
    } catch (err) {
      toast.error(
        "Failed to delete notification",
        errorText(err)
      );
    }
  };

  const changePage = (next: number) => {
    setPage(next);
    setLoading(true);
  };

  const changeMode = (next: TabMode) => {
    if (next === mode) return;

    setMode(next);
    changePage(1);
    setError("");
  };

  // Server render and initial client render both return null.
  // This prevents auth-dependent markup from causing a hydration mismatch.
  if (!hasHydrated || isPending || !user?.id) {
    return null;
  }

  const isCurrentUserDataReady = loadedForUserId === user.id;
  const isPageLoading = loading || !isCurrentUserDataReady;

  const search = query.trim().toLowerCase();

  const visible = notifications.filter(
    (n) =>
      (mode === "all" ||
        (mode === "read" ? n.isRead : !n.isRead)) &&
      `${n.title} ${n.message}`.toLowerCase().includes(search)
  );

  const rows = ["Today", "Yesterday", "Earlier"].flatMap((label) => {
    const items = visible.filter(
      (n) => dayGroup(n.createdAt) === label
    );

    return items.length ? [label, ...items] : [];
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-3xl p-4 md:p-6">
        <header className="mb-6 flex items-center gap-4">
          <motion.div
            key={unreadCount}
            animate={
              unreadCount > 0
                ? { rotate: [0, -18, 15, -10, 6, 0] }
                : {}
            }
            transition={{ duration: 0.7 }}
            className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"
          >
            <Bell className="size-6" />

            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -right-2 -top-2 px-1.5"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </Badge>
            )}
          </motion.div>

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              Notifications
            </h1>

            <p className="text-sm text-muted-foreground">
              {unreadCount > 0
                ? `${unreadCount} unread in your marketplace`
                : "You’re all caught up"}
            </p>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={refresh}
            disabled={refreshing}
            aria-label="Refresh"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
            />
          </Button>
        </header>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Tabs
            value={mode}
            onValueChange={(value) =>
              changeMode(value as TabMode)
            }
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="read">Read</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search this page"
              aria-label="Search this page"
              className="pl-9"
            />
          </div>

          <Button
            variant="ghost"
            onClick={() => void markAllAsRead()}
            disabled={markingAll || unreadCount === 0}
          >
            <CheckCheck className="size-4" />
            Mark all as read
          </Button>
        </div>

        {isPageLoading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-24 w-full rounded-xl"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border p-8 text-center">
            <p className="text-sm text-error">{error}</p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={refresh}
            >
              Try again
            </Button>
          </div>
        ) : (
          <div className="relative space-y-3">
            <AnimatePresence mode="popLayout">
              {rows.map((row) =>
                typeof row === "string" ? (
                  <motion.h2
                    layout
                    key={row}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="pt-2 text-sm font-medium text-muted-foreground"
                  >
                    {row}
                  </motion.h2>
                ) : (
                  <motion.article
                    layout
                    key={row._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -80 }}
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 30,
                    }}
                    className={`rounded-xl border p-4 transition-colors hover:border-primary/40 ${row.isRead
                        ? "border-border bg-card"
                        : "border-primary/30 bg-primary/5"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3
                        className={`text-sm ${row.isRead
                            ? "font-medium"
                            : "font-semibold"
                          }`}
                      >
                        {!row.isRead && (
                          <span
                            className="mr-2 inline-block size-2 rounded-full bg-primary"
                            aria-label="Unread"
                          />
                        )}

                        {row.title}
                      </h3>

                      <time className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(row.createdAt)}
                      </time>
                    </div>

                    <p className="mt-1 break-words text-sm text-muted-foreground">
                      {row.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {row.link && (
                        <Link
                          href={
                            row.link.startsWith("/")
                              ? row.link
                              : `/dashboard/${row.link}`
                          }
                          onClick={() => {
                            if (!row.isRead) {
                              void markAsRead(row._id);
                            }
                          }}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          View details
                        </Link>
                      )}

                      {!row.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void markAsRead(row._id)}
                        >
                          <Check className="size-4" />
                          Mark as read
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-auto text-muted-foreground hover:text-error"
                        onClick={() => setDeleteTarget(row)}
                        aria-label="Delete notification"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </motion.article>
                )
              )}
            </AnimatePresence>

            {rows.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground"
              >
                <Bell className="mx-auto mb-3 size-10 opacity-40" />

                <p className="font-medium">
                  {search
                    ? "No matches on this page"
                    : "No notifications"}
                </p>

                <p className="mt-1 text-sm">
                  {search
                    ? "Try a different word."
                    : mode === "all"
                      ? "Your notifications will appear here."
                      : `You have no ${mode} notifications.`}
                </p>
              </motion.div>
            )}
          </div>
        )}

        <nav className="mt-6 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isPageLoading}
            onClick={() => changePage(page - 1)}
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>

          <span className="text-sm text-muted-foreground">
            Page {page}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= pages || isPageLoading}
            onClick={() => changePage(page + 1)}
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </nav>

        <AlertDialog
          open={deleteTarget !== null}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Delete this notification?
              </AlertDialogTitle>

              <AlertDialogDescription>
                “{deleteTarget?.title}” will be removed. This can’t
                be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>

              <AlertDialogAction
                onClick={() => void confirmDelete()}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MotionConfig>
  );
}
