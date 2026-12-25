"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Bell, Check, CheckCheck, PartyPopper } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

type Notification = {
  _id: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string | Date;
};

const API_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000").replace(/\/+$/, "");

async function api(path: string, fallback: string, init?: RequestInit) {
  const response = await fetch(`${API_URL}/api/notifications${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error?.message || result?.message || fallback);
  return result;
}

async function getNotifications() {
  const result = await api("?unreadOnly=false&page=1&limit=20", "Failed to load notifications");
  const data = result?.data ?? result;
  if (!Array.isArray(data?.notifications)) throw new Error("Invalid notifications response");
  const items: Notification[] = data.notifications;
  const unread: number = data.unreadCount ?? items.filter((n) => !n.isRead).length;
  return { items, unread };
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export function NotificationBadge({ unreadCount = 0, className = "" }: { unreadCount: number; className?: string }) {
  return (
    <AnimatePresence>
      {unreadCount > 0 && (
        <motion.span
          key={unreadCount}
          initial={{ scale: 0.3 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className={`absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground ring-2 ring-background ${className}`}
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function NotificationBell({ className = "" }: { className?: string } = {}) {
  const { user } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");

  const apply = (data: { items: Notification[]; unread: number }) => {
    setNotifications(data.items);
    setUnreadCount(data.unread);
    setApiError("");
  };

  const load = () =>
    getNotifications()
      .then(apply)
      .catch((err) => setApiError(errorText(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    getNotifications()
      .then((data) => {
        if (cancelled) return;
        setNotifications(data.items);
        setUnreadCount(data.unread);
        setApiError("");
      })
      .catch((err) => { if (!cancelled) setApiError(errorText(err)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user?.id]);

  const markAsRead = async (id: string) => {
    try {
      await api(`/${id}/read`, "Failed to mark as read", { method: "PATCH" });
      setNotifications((list) => list.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      toast.error("Failed to mark notification as read", errorText(err));
    }
  };

  const markAllAsRead = async () => {
    try {
      await api("/read-all", "Failed to mark all as read", { method: "PATCH" });
      setNotifications((list) => list.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark all as read", errorText(err));
    }
  };

  const open = (notification: Notification) => {
    if (!notification.isRead) void markAsRead(notification._id);
    setIsOpen(false);
    const link = notification.link || "/dashboard/notifications";
    router.push(link.startsWith("/") ? link : `/dashboard/${link}`);
  };

  const visible = tab === "unread" ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <MotionConfig reducedMotion="user">
      <Popover
        open={isOpen}
        onOpenChange={(next) => {
          setIsOpen(next);
          if (next) void load(); // refresh quietly, keeping the old list on screen
        }}
      >
        <PopoverTrigger
          aria-label="Notifications"
          className={`relative flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent ${className}`}
        >
          <motion.span
            key={unreadCount}
            animate={unreadCount > 0 ? { rotate: [0, -20, 16, -10, 6, 0] } : {}}
            whileHover={{ rotate: 15 }}
            transition={{ duration: 0.7 }}
            style={{ originY: 0 }}
          >
            <Bell className="size-[18px]" />
          </motion.span>
          <NotificationBadge unreadCount={unreadCount} />
        </PopoverTrigger>

        <PopoverContent align="end" className="z-[100] w-[23rem] max-w-[92vw] gap-0 overflow-hidden rounded-2xl p-0 shadow-xl">
          <div className="flex items-center justify-between px-4 pt-4">
            <h3 className="text-base font-semibold">Notifications</h3>
            <Button variant="ghost" size="sm" disabled={unreadCount === 0} onClick={() => void markAllAsRead()}>
              <CheckCheck className="size-4" />
              Mark all as read
            </Button>
          </div>

          <div className="flex gap-1 border-b border-border px-4 py-2">
            {(["all", "unread"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={`relative rounded-full px-3 py-1 text-xs font-medium ${tab === value ? "text-primary-foreground" : "text-muted-foreground"}`}
              >
                {tab === value && <motion.span layoutId="bell-tab" className="absolute inset-0 rounded-full bg-primary" />}
                <span className="relative">{value === "all" ? "All" : `Unread (${unreadCount})`}</span>
              </button>
            ))}
          </div>

          <div className="max-h-96 overflow-y-auto overflow-x-hidden p-2">
            {loading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : apiError && notifications.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm text-error">{apiError}</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void load()}>Try again</Button>
              </div>
            ) : visible.length === 0 ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-8 text-center text-muted-foreground">
                <PartyPopper className="mx-auto mb-2 size-8 text-primary" />
                <p className="text-sm font-medium">
                  {tab === "unread" && unreadCount > 0 ? "Older unread ones are in View all" : "You’re all caught up"}
                </p>
              </motion.div>
            ) : (
              <AnimatePresence initial mode="popLayout">
                {visible.map((n, index) => (
                  <motion.div
                    layout
                    key={n._id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: Math.min(index, 6) * 0.04 } }}
                    exit={{ opacity: 0, x: -40 }}
                    className={`group relative mb-1 rounded-xl transition-colors hover:bg-muted ${n.isRead ? "" : "bg-primary/5"}`}
                  >
                    <button type="button" onClick={() => open(n)} className="flex w-full gap-3 p-3 pr-10 text-left">
                      <span className={`grid size-9 shrink-0 place-items-center rounded-full transition-transform group-hover:scale-110 ${n.isRead ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary"}`}>
                        <Bell className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm ${n.isRead ? "font-medium" : "font-semibold"}`}>{n.title}</span>
                        <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.message}</span>
                        <span className={`mt-1 block text-[11px] ${n.isRead ? "text-muted-foreground" : "text-primary"}`}>{formatDate(n.createdAt)}</span>
                      </span>
                    </button>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => void markAsRead(n._id)}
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

          <button
            type="button"
            onClick={() => { setIsOpen(false); router.push("/dashboard/notifications"); }}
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

function formatDate(value: string | Date) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  const minutes = Math.floor(Math.max(0, Date.now() - date.getTime()) / 60000);
  if (minutes >= 1440) return `${Math.floor(minutes / 1440)}d ago`;
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ago`;
  return minutes > 0 ? `${minutes}m ago` : "just now";
}