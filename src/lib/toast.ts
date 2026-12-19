"use client";

import { toast as baseToastManager } from "@/components/ui/toast";

export type ToastVariant =
  | "default"
  | "success"
  | "error"
  | "info"
  | "warning"
  | "loading";

export type ApiErrorOptions = {
  fallback?: string;
  id?: string;
};

type ErrorPayload = {
  message?: unknown;
  msg?: unknown;
  error?: unknown;
  errors?: unknown;
  issues?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function collectValidationMessages(input: unknown): string[] {
  const out: string[] = [];

  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === "string" && item.trim()) {
        out.push(item.trim());
      } else if (
        isRecord(item) &&
        typeof item.message === "string" &&
        item.message.trim()
      ) {
        out.push(item.message.trim());
      }
    }
  } else if (isRecord(input)) {
    for (const value of Object.values(input)) {
      out.push(...collectValidationMessages(value));
    }
  }

  return out;
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (typeof err === "string") {
    const trimmed = err.trim();
    if (!trimmed) return fallback;
    if (trimmed.toLowerCase().includes("failed to fetch")) {
      return "Network error. Please check your connection and try again.";
    }
    return trimmed;
  }

  if (err instanceof Error) {
    if (err.message.toLowerCase().includes("failed to fetch")) {
      return "Network error. Please check your connection and try again.";
    }
    return err.message || fallback;
  }

  if (isRecord(err)) {
    const payload = err as ErrorPayload;

    if (
      isRecord(payload.error) &&
      typeof payload.error.message === "string" &&
      payload.error.message.trim()
    ) {
      return payload.error.message.trim();
    }
    if (typeof payload.error === "string" && payload.error.trim()) {
      return payload.error.trim();
    }
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message.trim();
    }
    if (typeof payload.msg === "string" && payload.msg.trim()) {
      return payload.msg.trim();
    }

    const validationMsgs = [
      ...collectValidationMessages(payload.errors),
      ...collectValidationMessages(payload.issues),
    ];
    if (validationMsgs.length > 0) {
      return validationMsgs.join(", ");
    }
  }

  return fallback;
}

function addToast(opts: {
  title?: string;
  description?: string;
  type?: "info" | "success" | "error" | "loading" | "warning";
  timeout?: number;
  priority?: "low" | "high";
  id?: string;
}) {
  const id =
    opts.id ?? `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  baseToastManager.add({
    id,
    title: opts.title,
    description: opts.description,
    type: opts.type,
    timeout: opts.timeout ?? (opts.type === "loading" ? 0 : 4000),
    priority: opts.priority,
  });

  return id;
}

export const toast = {
  success(message: string, description?: string, id?: string) {
    return addToast({ title: message, description, type: "success", id });
  },
  error(message: string, description?: string, id?: string) {
    return addToast({
      title: message,
      description,
      type: "error",
      timeout: 6000,
      priority: "high",
      id,
    });
  },
  info(message: string, description?: string, id?: string) {
    return addToast({
      title: message,
      description,
      type: "info",
      priority: "low",
      id,
    });
  },
  warning(message: string, description?: string, id?: string) {
    return addToast({
      title: message,
      description,
      type: "warning",
      timeout: 5000,
      id,
    });
  },
  loading(message: string, description?: string, id?: string) {
    return addToast({
      title: message,
      description,
      type: "loading",
      timeout: 0,
      id,
    });
  },
  fromApiError(err: unknown, options?: ApiErrorOptions) {
    const message = getApiErrorMessage(err, options?.fallback);
    return addToast({
      title: message,
      type: "error",
      timeout: 6000,
      priority: "high",
      id: options?.id,
    });
  },
  dismiss(id?: string) {
    if (id) {
      baseToastManager.close(id);
    } else {
      baseToastManager.close();
    }
  },
};
