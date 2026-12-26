
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  MotionConfig,
  motion,
} from "framer-motion";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  PartyPopper,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

/* =========================================
   TYPES
========================================= */

type Notification = {
  _id: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string | Date;
};

type NotificationPayload = {
  notifications: Notification[];
  unreadCount?: number;
};

type NotificationApiResponse =
  | NotificationPayload
  | {
    data?: NotificationPayload | null;
  };

type NotificationState = {
  userId: string | null;
  items: Notification[];
  unread: number;
  error: string;
};

const INITIAL_STATE: NotificationState = {
  userId: null,
  items: [],
  unread: 0,
  error: "",
};

/* =========================================
   HYDRATION
========================================= */

function subscribeNoop() {
  return () => { };
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function useHasHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );
}

/* =========================================
   HELPERS
========================================= */

function errorText(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong";
}

async function notificationRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  return apiRequest<T>(`/notifications${path}`, {
    ...options,
    cache: "no-store",
  });
}

async function getNotifications(): Promise<{
  items: Notification[];
  unread: number;
}> {
  const result =
    await notificationRequest<NotificationApiResponse>(
      "?unreadOnly=false&page=1&limit=20"
    );

  const data =
    "notifications" in result
      ? result
      : result.data;

  if (
    !data ||
    !Array.isArray(data.notifications)
  ) {
    throw new Error("Invalid notifications response");
  }

  const items = data.notifications;

  return {
    items,
    unread:
      typeof data.unreadCount === "number"
        ? data.unreadCount
        : items.filter(
          (notification) => !notification.isRead
        ).length,
  };
}

function formatDate(value: string | Date): string {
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

/* =========================================
   NOTIFICATION BADGE
========================================= */

export function NotificationBadge({
  unreadCount = 0,
  className = "",
}: {
  unreadCount: number;
  className?: string;
}) {
  return (
    <AnimatePresence>
      {unreadCount > 0 && (
        <motion.span
          key={unreadCount}
          initial={{ scale: 0.3 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 18,
          }}
          className={`absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground ring-2 ring-background ${className}`}
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* =========================================
   NOTIFICATION BELL
========================================= */

export function NotificationBell({
  className = "",
}: {
  className?: string;
} = {}) {
  const { user, isPending } = useAuth();

  const router = useRouter();
  const hasHydrated = useHasHydrated();

  const requestSequence = useRef(0);

  const [notificationState, setNotificationState] =
    useState<NotificationState>(INITIAL_STATE);

  const [isOpen, setIsOpen] = useState(false);

  const [tab, setTab] = useState<"all" | "unread">("all");

  const userId = user?.id ?? null;

  const isCurrentUserData =
    !!userId && notificationState.userId === userId;

  const notifications = isCurrentUserData
    ? notificationState.items
    : [];

  const unreadCount = isCurrentUserData
    ? notificationState.unread
    : 0;

  const apiError = isCurrentUserData
    ? notificationState.error
    : "";

  const loading =
    !!userId && !isCurrentUserData;

  /* =========================================
     INITIAL NOTIFICATION FETCH
  ========================================= */

  useEffect(() => {
    if (!hasHydrated || isPending || !userId) {
      return;
    }

    let cancelled = false;

    const currentUserId = userId;
    const requestId = ++requestSequence.current;

    getNotifications()
      .then((data) => {
        if (
          cancelled ||
          requestSequence.current !== requestId
        ) {
          return;
        }

        setNotificationState({
          userId: currentUserId,
          items: data.items,
          unread: data.unread,
          error: "",
        });
      })
      .catch((error: unknown) => {
        if (
          cancelled ||
          requestSequence.current !== requestId
        ) {
          return;
        }

        setNotificationState((previous) => {
          if (previous.userId !== currentUserId) {
            return {
              userId: currentUserId,
              items: [],
              unread: 0,
              error: errorText(error),
            };
          }

          return {
            ...previous,
            error: errorText(error),
          };
        });
      });

    return () => {
      cancelled = true;

      if (requestSequence.current === requestId) {
        requestSequence.current += 1;
      }
    };
  }, [hasHydrated, isPending, userId]);

  /* =========================================
     LOAD / REFRESH NOTIFICATIONS
  ========================================= */

  const load = useCallback(async () => {
    if (isPending || !userId) {
      return;
    }

    const requestId = ++requestSequence.current;
    const currentUserId = userId;

    try {
      const data = await getNotifications();

      if (requestSequence.current !== requestId) {
        return;
      }

      setNotificationState({
        userId: currentUserId,
        items: data.items,
        unread: data.unread,
        error: "",
      });
    } catch (error) {
      if (requestSequence.current !== requestId) {
        return;
      }

      setNotificationState((previous) => {
        if (previous.userId !== currentUserId) {
          return {
            userId: currentUserId,
            items: [],
            unread: 0,
            error: errorText(error),
          };
        }

        return {
          ...previous,
          error: errorText(error),
        };
      });
    }
  }, [isPending, userId]);

  /* =========================================
     MARK ONE AS READ
  ========================================= */

  const markAsRead = async (id: string) => {
    if (isPending || !userId) {
      return;
    }

    const currentUserId = userId;

    try {
      await notificationRequest(`/${id}/read`, {
        method: "PATCH",
      });

      setNotificationState((previous) => {
        if (previous.userId !== currentUserId) {
          return previous;
        }

        const notification = previous.items.find(
          (item) => item._id === id
        );

        if (!notification || notification.isRead) {
          return previous;
        }

        return {
          ...previous,
          items: previous.items.map((item) =>
            item._id === id
              ? { ...item, isRead: true }
              : item
          ),
          unread: Math.max(0, previous.unread - 1),
        };
      });
    } catch (error) {
      toast.error(
        "Failed to mark notification as read",
        errorText(error)
      );
    }
  };

  /* =========================================
     MARK ALL AS READ
  ========================================= */

  const markAllAsRead = async () => {
    if (isPending || !userId) {
      return;
    }

    const currentUserId = userId;

    try {
      await notificationRequest("/read-all", {
        method: "PATCH",
      });

      setNotificationState((previous) => {
        if (previous.userId !== currentUserId) {
          return previous;
        }

        return {
          ...previous,
          items: previous.items.map((item) => ({
            ...item,
            isRead: true,
          })),
          unread: 0,
          error: "",
        };
      });

      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(
        "Failed to mark all as read",
        errorText(error)
      );
    }
  };

  /* =========================================
     OPEN NOTIFICATION
  ========================================= */

  const openNotification = (
    notification: Notification
  ) => {
    if (isPending || !userId) {
      return;
    }

    if (!notification.isRead) {
      void markAsRead(notification._id);
    }

    setIsOpen(false);

    const link =
      notification.link || "/dashboard/notifications";

    router.push(
      link.startsWith("/")
        ? link
        : `/dashboard/${link}`
    );
  };

  /* =========================================
     HYDRATION / AUTH GUARD
  ========================================= */

  if (!hasHydrated || isPending || !userId) {
    return null;
  }

  const visible =
    tab === "unread"
      ? notifications.filter(
        (notification) => !notification.isRead
      )
      : notifications;

  /* =========================================
     RENDER
  ========================================= */

  return (
    <MotionConfig reducedMotion="user">
      <Popover
        open={isOpen}
        onOpenChange={(next) => {
          setIsOpen(next);

          if (next && userId && !isPending) {
            void load();
          }
        }}
      >
        <PopoverTrigger
          aria-label="Notifications"
          className={`relative flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent ${className}`}
        >
          <motion.span
            key={unreadCount}
            animate={
              unreadCount > 0
                ? {
                  rotate: [0, -20, 16, -10, 6, 0],
                }
                : {}
            }
            whileHover={{ rotate: 15 }}
            transition={{ duration: 0.7 }}
            style={{ originY: 0 }}
          >
            <Bell className="size-[18px]" />
          </motion.span>

          <NotificationBadge unreadCount={unreadCount} />
        </PopoverTrigger>

        <PopoverContent
          align="end"
          data-notification-panel
          className="z-[100] w-[23rem] max-w-[92vw] gap-0 overflow-hidden rounded-2xl p-0 shadow-xl"
        >
          {/* HEADER */}

          <div className="flex items-center justify-between px-4 pt-4">
            <h3 className="text-base font-semibold">
              Notifications
            </h3>

            <Button
              variant="ghost"
              size="sm"
              disabled={unreadCount === 0}
              onClick={() => void markAllAsRead()}
            >
              <CheckCheck className="size-4" />
              Mark all as read
            </Button>
          </div>

          {/* TABS */}

          <div className="flex gap-1 border-b border-border px-4 py-2">
            {(["all", "unread"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={`relative rounded-full px-3 py-1 text-xs font-medium ${tab === value
                    ? "text-primary-foreground"
                    : "text-muted-foreground"
                  }`}
              >
                {tab === value && (
                  <motion.span
                    layoutId="bell-tab"
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                )}

                <span className="relative">
                  {value === "all"
                    ? "All"
                    : `Unread (${unreadCount})`}
                </span>
              </button>
            ))}
          </div>

          {/* NOTIFICATION LIST */}

          <div
            className="max-h-96 overflow-y-auto overflow-x-hidden p-2"
            aria-live="polite"
          >
            {loading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((index) => (
                  <Skeleton
                    key={index}
                    className="h-16 w-full rounded-xl"
                  />
                ))}
              </div>
            ) : apiError && notifications.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm text-destructive">
                  {apiError}
                </p>

                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => void load()}
                >
                  Try again
                </Button>
              </div>
            ) : visible.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center text-muted-foreground"
              >
                <PartyPopper className="mx-auto mb-2 size-8 text-primary" />

                <p className="text-sm font-medium">
                  You’re all caught up
                </p>
              </motion.div>
            ) : (
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((notification, index) => (
                  <motion.div
                    layout
                    key={notification._id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      transition: {
                        delay: Math.min(index, 6) * 0.04,
                      },
                    }}
                    exit={{ opacity: 0, x: -40 }}
                    className={`group relative mb-1 rounded-xl transition-colors hover:bg-muted ${notification.isRead
                        ? ""
                        : "bg-primary/5"
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        openNotification(notification)
                      }
                      className="flex w-full gap-3 p-3 pr-10 text-left"
                    >
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-full transition-transform group-hover:scale-110 ${notification.isRead
                            ? "bg-muted text-muted-foreground"
                            : "bg-primary/15 text-primary"
                          }`}
                      >
                        <Bell className="size-4" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-sm ${notification.isRead
                              ? "font-medium"
                              : "font-semibold"
                            }`}
                        >
                          {notification.title}
                        </span>

                        <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {notification.message}
                        </span>

                        <span
                          className={`mt-1 block text-[11px] ${notification.isRead
                              ? "text-muted-foreground"
                              : "text-primary"
                            }`}
                        >
                          {formatDate(notification.createdAt)}
                        </span>
                      </span>
                    </button>

                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() =>
                          void markAsRead(notification._id)
                        }
                        aria-label="Mark as read"
                        title="Mark as read"
                        className="absolute right-2 top-3 grid size-7 place-items-center rounded-full text-primary hover:bg-primary/15"
                      >
                        <Check className="size-4" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          {/* FOOTER */}

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              router.push("/dashboard/notifications");
            }}
            className="group flex w-full items-center justify-center gap-1 border-t border-border p-3 text-sm font-medium text-primary hover:bg-muted"
          >
            View all notifications

            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </button>
        </PopoverContent>
      </Popover>
    </MotionConfig>
  );
}
