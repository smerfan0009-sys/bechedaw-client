"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  XIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react"

const toast = ToastPrimitive.createToastManager()

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-4 z-[9999] mx-auto w-auto max-w-[390px] outline-none sm:right-5 sm:bottom-5 sm:left-auto sm:mx-0 sm:w-full",
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, toast: toastItem, ...props }: ToastPrimitive.Root.Props) {
  const type = toastItem?.type

  const accentClasses =
    type === "success"
      ? "border-emerald-500/25 shadow-emerald-500/10"
      : type === "error"
        ? "border-rose-500/30 shadow-rose-500/10"
        : type === "warning"
          ? "border-amber-500/30 shadow-amber-500/10"
          : type === "info"
            ? "border-sky-500/25 shadow-sky-500/10"
            : "border-border/80 shadow-black/10"

  return (
    <ToastPrimitive.Root
      data-slot="toast"
      toast={toastItem}
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom overflow-hidden rounded-2xl border bg-popover/90 text-popover-foreground shadow-xl backdrop-blur-xl will-change-transform outline-none select-none transition-shadow duration-200 hover:-translate-y-0.5 hover:shadow-2xl focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.08)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_450ms_cubic-bezier(0.22,1,0.36,1),opacity_400ms,height_150ms]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-limited:opacity-0 data-starting-style:[transform:translateY(140%)_scale(0.96)] data-starting-style:opacity-0",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(140%)_scale(0.96)] [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:opacity-0",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        accentClasses,
        className
      )}
      {...props}
    />
  )
}

function ToastGlow({ type }: { type: string | undefined }) {
  const glow =
    type === "success"
      ? "bg-[radial-gradient(circle_at_0%_50%,rgba(16,185,129,0.22),transparent_62%)]"
      : type === "error"
        ? "bg-[radial-gradient(circle_at_0%_50%,rgba(244,63,94,0.24),transparent_62%)]"
        : type === "warning"
          ? "bg-[radial-gradient(circle_at_0%_50%,rgba(245,158,11,0.22),transparent_62%)]"
          : type === "info"
            ? "bg-[radial-gradient(circle_at_0%_50%,rgba(14,165,233,0.22),transparent_62%)]"
            : "bg-[radial-gradient(circle_at_0%_50%,rgba(120,120,120,0.14),transparent_62%)]"

  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", glow)}
    />
  )
}

function ToastAccentBar({ type }: { type: string | undefined }) {
  const barColor =
    type === "success"
      ? "bg-emerald-500"
      : type === "error"
        ? "bg-rose-500"
        : type === "warning"
          ? "bg-amber-500"
          : type === "info"
            ? "bg-sky-500"
            : type === "loading"
              ? "bg-primary"
              : "bg-muted-foreground/40"

  return (
    <span
      aria-hidden="true"
      className={cn("absolute inset-y-0 left-0 w-1 overflow-hidden", barColor)}
    >
      <span
        className={cn(
          "block h-1/2 w-full bg-gradient-to-b from-transparent via-white/75 to-transparent",
          type === "loading"
            ? "animate-[toast-bar-shimmer_1.1s_ease-in-out_infinite]"
            : "animate-[toast-bar-shimmer_2.6s_ease-in-out_1]"
        )}
      />
    </span>
  )
}

function ToastProgress({
  timeout,
  type,
}: {
  timeout: number | undefined
  type: string | undefined
}) {
  if (!timeout || timeout <= 0 || type === "loading") return null

  const fillClass =
    type === "success"
      ? "bg-emerald-500/70"
      : type === "error"
        ? "bg-rose-500/75"
        : type === "warning"
          ? "bg-amber-500/75"
          : type === "info"
            ? "bg-sky-500/75"
            : "bg-foreground/35"

  return (
    <span
      aria-hidden="true"
      data-slot="toast-progress"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] overflow-hidden bg-border/40"
    >
      <span
        style={{ animationDuration: `${timeout}ms` }}
        className={cn(
          "block h-full w-full origin-left animate-[toast-progress_linear_forwards] group-hover/toast:[animation-play-state:paused]",
          fillClass
        )}
      />
    </span>
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "relative flex h-full items-center gap-3 overflow-hidden py-3.5 pr-3 pl-4.5 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-semibold leading-snug tracking-tight text-foreground", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0 rounded-lg text-xs font-medium", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative size-7 shrink-0 rounded-lg text-muted-foreground/70 transition-colors after:absolute after:-inset-1.5 after:content-[''] hover:bg-muted hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? <XIcon className="size-3.5" aria-hidden="true" />}
    </ToastPrimitive.Close>
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null
  let badgeClass = "bg-muted text-muted-foreground"

  if (type === "success") {
    icon = <CircleCheckIcon aria-hidden="true" />
    badgeClass = "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
  }

  if (type === "info") {
    icon = <InfoIcon aria-hidden="true" />
    badgeClass = "bg-sky-500/15 text-sky-600 dark:text-sky-400"
  }

  if (type === "warning") {
    icon = <TriangleAlertIcon aria-hidden="true" />
    badgeClass = "bg-amber-500/15 text-amber-600 dark:text-amber-400"
  }

  if (type === "error") {
    icon = <OctagonXIcon aria-hidden="true" />
    badgeClass = "bg-rose-500/15 text-rose-600 dark:text-rose-400"
  }

  if (type === "loading") {
    icon = <Loader2Icon className="animate-spin" aria-hidden="true" />
    badgeClass = "bg-primary/15 text-primary"
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className={cn(
        "flex size-8 shrink-0 animate-[toast-icon-pop_420ms_cubic-bezier(0.22,1,0.36,1)_both] items-center justify-center rounded-xl [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        badgeClass
      )}
    >
      {icon}
    </span>
  )
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastGlow type={toastItem.type} />
      <ToastAccentBar type={toastItem.type} />
      <ToastContent>
        <ToastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
      <ToastProgress timeout={toastItem.timeout} type={toastItem.type} />
    </Toast>
  ))
}

function Toaster({
  children,
  toastManager = toast,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
}