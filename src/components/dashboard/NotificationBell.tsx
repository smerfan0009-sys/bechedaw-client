"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/lib/toast";
import { Bell } from "lucide-react";

type NotificationBadgeProps = {
  unreadCount: number;
  className?: string;
};

export function NotificationBadge({ unreadCount = 0, className = "" }: NotificationBadgeProps) {
  return (
    <span
      className={`absolute -top-1 -right-1 size-4 bg-accent text-xs font-medium text-[var(--foreground)] rounded-full flex items-center justify-center ${className}`}
    >
      {unreadCount > 0 ? unreadCount : null}
    </span>
  );
}

type NotificationBellProps = {
  className?: string;
};

export function NotificationBell({ className }: NotificationBellProps = {}) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Array<{
    _id: string;
    title: string;
    message: string;
    link: string;
    isRead: boolean;
    createdAt: Date;
  }>>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch notifications when component mounts or user changes
  useEffect(() => {
    let mounted = true;
    if (!user?.id) {
      setLoading(false);
      return;
    }

    async function fetchNotifications() {
      setLoading(true);
      try {
        const result = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications?unreadOnly=false&page=1&limit=20`,
          { credentials: "include" }
        );

        const data = await result.json();

        if (mounted && data?.notifications) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      } catch (error) {
        toast.error("Failed to load notifications", error instanceof Error ? error.message : "Unknown error");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchNotifications();

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  // Refresh count when notifications change
  useEffect(() => {
    if (unreadCount > 0 && notifications.length > 0) {
      const count = notifications.filter(n => !n.isRead).length;
      setUnreadCount(count);
    }
  }, [notifications, unreadCount]);

  return (
    <span className="relative">
      <button
        aria-label="Notifications"
        className="relative flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed"
      >
        <Bell className="size-[18px]" />
        <NotificationBadge unreadCount={unreadCount} />
      </button>

      {unreadCount > 0 && (
        <div
          className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-lg shadow-lg p-4 z-50"
          role="menu"
          aria-label="Notifications menu"
        >
          {loading ? (
            <div className="h-24 w-full animate-pulse">
              <div className="h-full w-full rounded-blg bg-muted" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">
              <p>No notifications</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {notifications.map((notif) => (
                <div
                  key={notif._id}
                  className="flex items-start gap-3 hover:bg-muted/50 rounded-lg p-3 cursor-pointer transition-colors"
                  onClick={() => {
                    // Mark as read when clicked and navigate
                    markAsRead(notif._id);
                    const link = notif.link.startsWith("/")
                      ? notif.link
                      : `/dashboard${notif.link}`;
                    window.location.href = link;
                  }}
                >
                  <div
                    className={[
                      "flex-shrink-0 size-3 w-3 h-3 rounded-full",
                      notif.isRead ? "bg-muted" : "bg-accent",
                      "mr-3",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate line-clamp-1">{notif.title}</p>
                    <p className="text-xs truncate line-clamp-1 text-muted-foreground">{notif.message}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(notif.createdAt)}
                  </span>
                </div>
              ))}

              {notifications.length < 20 && (
                <div className="p-2 text-center text-xs text-muted-foreground">
                  <a
                    href="/dashboard/notifications"
                    className="underline text-primary hover:text-primary-dark"
                  >
                    View all notifications
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-border">
            <button
              onClick={() => markAllAsRead()}
              className="w-full text-sm text-primary hover:text-primary-dark"
            >
              Mark all as read
            </button>
          </div>
        </div>
      )}
    </span>
  );
}

function formatDate(date: Date): string {
  if (!date) return "";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays > 0) {
    return `${diffDays}d ago`;
  }
  if (diffHours > 0) {
    return `${diffHours}h ago`;
  }
  if (diffMinutes > 0) {
    return `${diffMinutes}m ago`;
  }
  return "just now";
}

async function markAsRead(notificationId: string) {
  try {
    await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications/${notificationId}/read`,
      { method: "PATCH", credentials: "include" }
    );
    window.location.reload();
  } catch (error) {
    toast.error("Failed to mark notification as read");
  }
}

async function markAllAsRead() {
  try {
    await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications/read-all`,
      { method: "PATCH", credentials: "include" }
    );
    window.location.reload();
  } catch (error) {
    toast.error("Failed to mark all notifications as read");
  }
}