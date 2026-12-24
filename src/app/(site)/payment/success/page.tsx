"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, Clock3, Copy, Home, PartyPopper, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const colors = ["#0f766e", "#f59e0b", "#ec4899", "#6366f1", "#22c55e"];

function Confetti() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 60 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute top-0 h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, backgroundColor: colors[i % colors.length] }}
          initial={{ y: -20, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: "100vh", x: ((i % 7) - 3) * 25, rotate: 360 + i * 20, opacity: 0 }}
          transition={{ duration: 2.4 + (i % 5) * 0.3, delay: (i % 10) * 0.08, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

const steps = [
  { title: "Checkout completed", text: "You’re back from Stripe.", done: true },
  { title: "Confirming payment", text: "Our server is verifying it.", done: false, active: true },
  { title: "Order update", text: "Check the latest status in My Orders.", done: false },
];

const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("order_id");
  const hasPaymentInfo = Boolean(sessionId && orderId);
  const [copied, setCopied] = useState(false);

  async function copyOrderId() {
    if (!orderId) return;
    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        {hasPaymentInfo && <Confetti />}

        <Card className="w-full max-w-lg rounded-3xl shadow-xl">
          <CardContent className="p-6 sm:p-10">
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.12 } } }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 12 }}
                className={`mx-auto flex size-24 items-center justify-center rounded-tl-[35%] rounded-br-[35%] rounded-tr-2xl rounded-bl-2xl text-white ${hasPaymentInfo ? "bg-[#0f766e]" : "bg-red-600"
                  }`}
              >
                {hasPaymentInfo ? <PartyPopper className="size-12" /> : <AlertCircle className="size-12" />}
              </motion.div>

              <motion.h1 variants={item} className="mt-6 text-3xl font-extrabold tracking-tight">
                {hasPaymentInfo ? "Yay! Thank you 🎉" : "Payment information missing"}
              </motion.h1>

              <motion.p variants={item} className="mt-3 text-muted-foreground">
                {hasPaymentInfo
                  ? "Great choice! We’re confirming your payment now."
                  : "Please check My Orders before trying to pay again."}
              </motion.p>

              {hasPaymentInfo && (
                <>
                  <motion.div variants={item} className="mt-4">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                      <Clock3 className="size-3.5" /> Awaiting confirmation
                    </Badge>
                  </motion.div>

                  <motion.ol variants={item} className="mt-8 space-y-5 text-left">
                    {steps.map((step) => (
                      <li key={step.title} className="flex gap-4">
                        <span
                          className={`relative flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${step.done
                              ? "border-[#0f766e] bg-[#0f766e] text-white"
                              : step.active
                                ? "border-amber-500 text-amber-500"
                                : "border-border text-muted-foreground"
                            }`}
                        >
                          {step.active && (
                            <motion.span
                              className="absolute inset-0 rounded-full border-2 border-amber-500"
                              animate={{ scale: [1, 1.6], opacity: [0.8, 0] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            />
                          )}
                          {step.done ? <Check className="size-4" /> : <Clock3 className="size-4" />}
                        </span>
                        <div>
                          <p className="font-semibold">{step.title}</p>
                          <p className="text-sm text-muted-foreground">{step.text}</p>
                        </div>
                      </li>
                    ))}
                  </motion.ol>

                  <motion.div
                    variants={item}
                    className="mt-8 flex items-center justify-between gap-3 rounded-2xl border border-dashed p-4 text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Order ID</p>
                      <p className="break-all font-mono text-sm">{orderId}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={copyOrderId} aria-label="Copy order ID">
                      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    </Button>
                  </motion.div>
                </>
              )}

              <motion.div variants={item} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/dashboard/user/orders" className={buttonVariants({ size: "lg", className: "flex-1 gap-2" })}>
                  <ShoppingBag className="size-4" /> View My Orders
                </Link>
                <Link href="/listings" className={buttonVariants({ variant: "outline", size: "lg", className: "flex-1 gap-2" })}>
                  <Home className="size-4" /> Continue Shopping
                </Link>
              </motion.div>

              <motion.p variants={item} className="mt-6 text-xs text-muted-foreground">
                Secure payments powered by Stripe · Bechedaw Marketplace
              </motion.p>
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