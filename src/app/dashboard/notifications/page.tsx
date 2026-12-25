"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/lib/toast";
import { Skeleton } from "@/components/ui/skeleton";

type NotificationProps = {
  _id: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: Date;
};

type NotificationListResult = {
  notifications: NotificationProps[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

type TabMode = "all" | "unread" | "read";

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

interface TabButtonProps {
  mode: TabMode;
  active: boolean;
  onSelect: () => void;
}

function TabButton({ mode, active, onSelect }: TabButtonProps) {
  return (
    <button onClick={onSelect} className="inline-flex items-center rounded-md text-sm font-medium">
      {mode === "all" ? "All" : mode === "unread" ? "Unread" : "Read"}
    </button>
  );
}

// Fetch notifications from API
async function fetchNotificationsFromAPI(
  serverUrl: string,
  userId: string,
  page: number,
  mode: TabMode
): Promise<{ notifications: NotificationProps[]; unreadCount: number }> {
  const result = await fetch(
    `${serverUrl}/api/notifications?unreadOnly=${mode === "unread"}&page=${page}&limit=20`,
    { credentials: "include" }
  );
  const data = await result.json();
  const notifications: NotificationProps[] = data?.notifications || [];
  const unreadCount: number = data?.notifications
    ?.filter((n: any) => !n.isRead).length || 0;
  return { notifications, unreadCount };
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationProps[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState<TabMode>("all");
  const [error, setError] = useState("");

  // Fetch notifications
  useEffect(() => {
    let mounted = true;
    if (!user?.id) {
      setLoading(false);
      return;
    }

    fetchNotificationsFromAPI(
      process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
      user.id,
      1,
      "all"
    ).then((data) => {
      if (mounted) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
        setLoading(false);
      }
    });
  }, [user?.id]);

  // Refresh count when mode changes
  useEffect(() => {
    if (notifications.length > 0) {
      setUnreadCount(
        notifications.filter((n: any) => !n.isRead).length
      );
    }
  }, [notifications]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications/${id}/read`,
        { method: "PATCH", credentials: "include" }
      );
      // Refresh notifications
      fetchNotificationsFromAPI(
        process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
        user?.id || "",
        1,
        mode
      ).then((data) => {
        if (user?.id) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      });
    } catch (err) {
      toast.error("Failed to mark notification as read");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications/read-all`,
        { method: "PATCH", credentials: "include" }
      );
      // Refresh notifications
      fetchNotificationsFromAPI(
        process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
        user?.id || "",
        1,
        mode
      ).then((data) => {
        if (user?.id) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      });
    } catch (err) {
      toast.error("Failed to mark all as read");
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Delete this notification?");
    if (!confirmed) return;
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications/${id}`,
        { method: "DELETE", credentials: "include" }
      );
      // Refresh notifications
      fetchNotificationsFromAPI(
        process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
        user?.id || "",
        1,
        mode
      ).then((data) => {
        if (user?.id) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      });
    } catch (err) {
      toast.error("Failed to delete notification");
    }
  };

  const handleDeleteAll = async () => {
    const confirmed = window.confirm("Delete all notifications?");
    if (!confirmed) return;
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000"}/api/notifications/read-all`,
        { method: "PATCH", credentials: "include" }
      );
      // Refresh notifications
      fetchNotificationsFromAPI(
        process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
        user?.id || "",
        1,
        mode
      ).then((data) => {
        if (user?.id) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      });
    } catch (err) {
      toast.error("Failed to delete all notifications");
    }
  };

  if (!user?.id) {
    return null;
  }

  if (loading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        <Skeleton className="h-6 w-48 rounded-blg mb-2" />
        <Skeleton className="h-6 w-3/4 rounded-blg mb-1" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-sm text-error">
        <p>{error}</p>
        <button
          onClick={() => {
            fetchNotificationsFromAPI(
              process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000",
              user?.id || "",
              1,
              mode
            ).then((data) => {
              setNotifications(data.notifications);
              setUnreadCount(data.unreadCount);
              setError("");
            });
          }}
          className="underline text-primary hover:text-primary-dark"
        >
          Retry
        </button>
      </div>
    );
  }

  const tabButtons = [
    { mode: "all", label: "All", isActive: mode === "all" },
    { mode: "unread", label: "Unread", isActive: mode === "unread" },
    { mode: "read", label: "Read", isActive: mode === "read" },
  ];

  return (
    <div className="p-4 md:p-6">
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4">
        <h1 className="text-xl font-semibold">Notifications</h1>
        <div className="flex gap-2">
          {tabButtons.map((tab) => {
            const modeValue = tab.mode as TabMode;
            return (
              <TabButton
                key={modeValue}
                mode={modeValue}
                active={tab.isActive}
                onSelect={() => setMode(modeValue)}
              />
            );
          })}
        </div>
      </header>

      {unreadCount > 0 && (
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-medium">
            {unreadCount} {unreadCount === 1 ? "unread" : `${unreadCount} unread`}
          </span>
          <button
            onClick={handleMarkAllAsRead}
            className="text-xs text-primary hover:text-primary-dark"
          >
            Mark all as read
          </button>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="p-6 text-center text-muted-foreground">
          <p>No notifications</p>
          {mode === "unread" && (
            <p className="text-xs text-muted-foreground">
              Try marking some as read or check back later.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className="flex items-start gap-3 rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => handleMarkAsRead(notif._id)}
            >
              <div
                className={[
                  "flex-shrink-0 size-3 w-3 h-3 rounded-full",
                  notif.isRead ? "bg-muted" : "bg-accent",
                  "mr-3 opacity-80",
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

      <div className="pt-4 border-t border-border flex items-center justify-between">
        <button onClick={handleMarkAllAsRead} className="text-sm text-primary hover:text-primary-dark">
          Mark all as read
        </button>
        <button onClick={handleDeleteAll} className="text-sm text-error hover:text-error-dark">
          Delete all
        </button>
      </div>
    </div>
  );
}