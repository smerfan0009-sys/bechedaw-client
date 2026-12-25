"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";

import {
  AlertCircle,
  Check,
  Clock3,
  Copy,
  Home,
  PartyPopper,
  ShoppingBag,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";

const colors = ["#0f766e", "#f59e0b", "#ec4899", "#6366f1", "#22c55e"];

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

interface OrderStatusResponse {
  _id?: string;
  id?: string;
  status: string;
  paymentStatus: string;
}

interface SessionVerificationResponse {
  id: string;
  status: string | null;
  payment_status: string;
  amount_total: number | null;
  currency: string | null;
  orderId: string;
  reconciliation: unknown;
}

function Confetti() {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {Array.from({ length: 60 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute top-0 h-3 w-2 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            backgroundColor: colors[i % colors.length],
          }}
          initial={{ y: -20, x: 0, rotate: 0, opacity: 1 }}
          animate={{
            y: "100vh",
            x: ((i % 7) - 3) * 25,
            rotate: 360 + i * 20,
            opacity: 0,
          }}
          transition={{
            duration: 2.4 + (i % 5) * 0.3,
            delay: (i % 10) * 0.08,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();

  const orderId = searchParams.get("order_id");
  const sessionId = searchParams.get("session_id");

  const [orderStatus, setOrderStatus] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  /**
   * 1. Verify Stripe session on the backend.
   * 2. Poll the database order until payment is confirmed.
   */
  useEffect(() => {
    let cancelled = false;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const maxAttempts = 30;
    let attempts = 0;

    const getErrorMessage = (error: unknown) => {
      return error instanceof Error
        ? error.message
        : "Unable to verify payment information.";
    };

    const startVerification = async () => {
      if (!orderId) {
        setLoading(false);
        setIsPolling(false);
        setErrorMessage("Order ID was not found in the payment URL.");
        return;
      }

      setLoading(true);
      setIsPolling(true);
      setErrorMessage(null);

      let lastError: string | null = null;

      /**
       * Verify the actual Stripe Checkout Session.
       * This endpoint requires the buyer to be authenticated.
       */
      if (sessionId) {
        try {
          await apiRequest<SessionVerificationResponse>(
            "/payments/verify-session",
            {
              method: "POST",
              body: JSON.stringify({
                sessionId,
              }),
            },
          );
        } catch (error) {
          if (cancelled) return;

          lastError = getErrorMessage(error);
        }
      } else {
        lastError = "Stripe session ID was not found in the payment URL.";
      }

      if (cancelled) return;

      /**
       * Database status is the final source of truth for this page.
       */
      const checkOrder = async () => {
        if (cancelled) return;

        attempts += 1;

        try {
          const order = await apiRequest<OrderStatusResponse>(
            `/orders/${encodeURIComponent(orderId)}`,
          );

          if (cancelled) return;

          setOrderStatus(order.status);
          setPaymentStatus(order.paymentStatus);
          setLoading(false);

          const paid = order.paymentStatus === "paid";

          const failed =
            order.paymentStatus === "failed" ||
            order.status === "cancelled";

          const refunded =
            order.paymentStatus === "refunded" ||
            order.status === "refunded";

          if (paid || failed || refunded) {
            setIsPolling(false);

            if (paid) {
              setErrorMessage(null);
            } else if (refunded) {
              setErrorMessage("This payment has been refunded.");
            } else {
              setErrorMessage(
                "Payment was not completed. Please check your order before retrying.",
              );
            }

            return;
          }
        } catch (error) {
          if (cancelled) return;

          lastError = getErrorMessage(error);
          setLoading(false);
        }

        if (attempts >= maxAttempts) {
          if (cancelled) return;

          setIsPolling(false);

          setErrorMessage(
            lastError ||
            "Payment confirmation is taking longer than expected. Please check My Orders shortly.",
          );

          return;
        }

        if (cancelled) return;

        setIsPolling(true);

        timeoutId = setTimeout(() => {
          void checkOrder();
        }, 2000);
      };

      void checkOrder();
    };

    void startVerification();

    return () => {
      cancelled = true;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [orderId, sessionId]);

  async function copyOrderId() {
    if (!orderId) return;

    try {
      await navigator.clipboard.writeText(orderId);

      setCopied(true);

      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }

      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  }

  const paid = paymentStatus === "paid";

  const refunded =
    paymentStatus === "refunded" || orderStatus === "refunded";

  const failed =
    paymentStatus === "failed" || orderStatus === "cancelled";

  const missingOrderId = !orderId;

  const effectiveLoading = missingOrderId ? false : loading;

  const statusText = paid
    ? "Payment confirmed"
    : refunded
      ? "Payment refunded"
      : failed
        ? "Payment failed"
        : "Payment pending";

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        {paid && <Confetti />}

        <Card className="w-full max-w-lg rounded-3xl shadow-xl">
          <CardContent className="p-6 sm:p-10">
            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                show: {
                  transition: {
                    staggerChildren: 0.12,
                  },
                },
              }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 12,
                }}
                className={`mx-auto flex size-24 items-center justify-center rounded-tl-[35%] rounded-br-[35%] rounded-tr-2xl rounded-bl-2xl text-white ${paid
                    ? "bg-[#0f766e]"
                    : failed || refunded
                      ? "bg-red-600"
                      : "bg-amber-500"
                  }`}
              >
                {paid ? (
                  <PartyPopper className="size-12" />
                ) : failed || refunded ? (
                  <AlertCircle className="size-12" />
                ) : (
                  <Clock3 className="size-12" />
                )}
              </motion.div>

              <motion.h1
                variants={item}
                className="mt-6 text-3xl font-extrabold tracking-tight"
              >
                {paid
                  ? "Yay! Thank you 🎉"
                  : refunded
                    ? "Payment refunded"
                    : failed
                      ? "Payment failed"
                      : "Confirming your payment"}
              </motion.h1>

              <motion.p
                variants={item}
                className="mt-3 text-muted-foreground"
              >
                {paid
                  ? "Your payment was successfully verified and your order is confirmed."
                  : refunded
                    ? "The payment for this order has been refunded."
                    : failed
                      ? "Payment was not completed. Check your order before trying again."
                      : "We are verifying your Stripe payment and updating your order."}
              </motion.p>

              <motion.div variants={item} className="mt-4">
                <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                  {effectiveLoading || isPolling ? (
                    <Clock3 className="size-3.5" />
                  ) : paid ? (
                    <Check className="size-3.5" />
                  ) : failed || refunded ? (
                    <AlertCircle className="size-3.5" />
                  ) : (
                    <Clock3 className="size-3.5" />
                  )}

                  {effectiveLoading
                    ? "Checking payment..."
                    : isPolling
                      ? "Verifying payment..."
                      : statusText}
                </Badge>
              </motion.div>

              {errorMessage && (
                <motion.div
                  variants={item}
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {errorMessage}
                </motion.div>
              )}

              {paymentStatus && (
                <motion.ol
                  variants={item}
                  className="mt-8 space-y-5 text-left"
                >
                  <li className="flex gap-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#0f766e] bg-[#0f766e] text-white">
                      <Check className="size-4" />
                    </span>

                    <div>
                      <p className="font-semibold">Checkout completed</p>
                      <p className="text-sm text-muted-foreground">
                        You returned from Stripe Checkout.
                      </p>
                    </div>
                  </li>

                  <li className="flex gap-4">
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${paid
                          ? "border-[#0f766e] bg-[#0f766e] text-white"
                          : failed || refunded
                            ? "border-red-600 text-red-600"
                            : "border-amber-500 text-amber-500"
                        }`}
                    >
                      {paid ? (
                        <Check className="size-4" />
                      ) : failed || refunded ? (
                        <AlertCircle className="size-4" />
                      ) : (
                        <Clock3 className="size-4" />
                      )}
                    </span>

                    <div>
                      <p className="font-semibold">Payment verification</p>
                      <p className="text-sm text-muted-foreground">
                        {paid
                          ? "Stripe payment verified and saved on the server."
                          : failed
                            ? "Payment could not be completed."
                            : refunded
                              ? "Payment refund recorded."
                              : "Verifying the Stripe session and payment record."}
                      </p>
                    </div>
                  </li>

                  <li className="flex gap-4">
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${paid
                          ? "border-[#0f766e] bg-[#0f766e] text-white"
                          : "border-border text-muted-foreground"
                        }`}
                    >
                      {paid ? (
                        <Check className="size-4" />
                      ) : (
                        <Clock3 className="size-4" />
                      )}
                    </span>

                    <div>
                      <p className="font-semibold">Order update</p>
                      <p className="text-sm text-muted-foreground">
                        {paid
                          ? `Order confirmed${orderStatus ? ` (${orderStatus})` : ""} and ready to process.`
                          : "Waiting for the database order status to update."}
                      </p>
                    </div>
                  </li>
                </motion.ol>
              )}

              <motion.div
                variants={item}
                className="mt-8 flex items-center justify-between gap-3 rounded-2xl border border-dashed p-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Order ID
                  </p>

                  <p className="break-all font-mono text-sm">
                    {orderId || "Not available"}
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={copyOrderId}
                  disabled={!orderId}
                  aria-label="Copy order ID"
                >
                  {copied ? (
                    <Check className="size-4" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                </Button>
              </motion.div>

              <motion.div
                variants={item}
                className="mt-8 flex flex-col gap-3 sm:flex-row"
              >
                <Link
                  href="/dashboard/user/orders"
                  className={buttonVariants({
                    size: "lg",
                    className: "flex-1 gap-2",
                  })}
                >
                  <ShoppingBag className="size-4" />
                  View My Orders
                </Link>

                <Link
                  href="/listings"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "flex-1 gap-2",
                  })}
                >
                  <Home className="size-4" />
                  Continue Shopping
                </Link>
              </motion.div>

              {paid && (
                <motion.p
                  variants={item}
                  className="mt-6 text-xs text-muted-foreground"
                >
                  Secure payments powered by Stripe · Bechedaw Marketplace
                </motion.p>
              )}
            </motion.div>
          </CardContent>
        </Card>
      </main>
    </MotionConfig>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
          Loading payment information...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}