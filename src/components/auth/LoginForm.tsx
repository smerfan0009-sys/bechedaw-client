
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import {
    ShoppingBag,
    Store,
    Eye,
    EyeOff,
    Loader2,
    ShieldCheck,
    ArrowRight,
    Sparkles,
    PackageCheck,
    BadgeCheck,
} from "lucide-react";

import { toast } from "@/lib/toast";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type LoginFormValues = {
    email: string;
    password: string;
};

type FieldErrors = Partial<Record<keyof LoginFormValues, string>>;

const INITIAL_VALUES: LoginFormValues = {
    email: "",
    password: "",
};

const inputClass =
    "h-11 rounded-xl border-input bg-background/80 transition-all focus-visible:ring-2 focus-visible:ring-primary/20";

function getFrontendCallbackUrl(path = "/") {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/+$/, "");

    if (appUrl) {
        return `${appUrl}${cleanPath}`;
    }

    if (typeof window !== "undefined") {
        return `${window.location.origin}${cleanPath}`;
    }

    return cleanPath;
}

export function LoginForm() {
    const router = useRouter();

    const [values, setValues] = useState<LoginFormValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const isBusy = isSubmitting || isGoogleLoading;

    const updateField = <K extends keyof LoginFormValues>(
        field: K,
        value: LoginFormValues[K]
    ) => {
        setValues((prev) => ({ ...prev, [field]: value }));

        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: undefined,
            }));
        }
    };

    const validateForm = (): boolean => {
        const nextErrors: FieldErrors = {};
        const email = values.email.trim();

        if (!email) {
            nextErrors.email = "Email address is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            nextErrors.email = "Please enter a valid email address.";
        }

        if (!values.password) {
            nextErrors.password = "Password is required.";
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };



    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error(
                "Please check the highlighted fields.",
                undefined,
                "login-validation"
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const signInRes = await authClient.signIn.email({
                email: values.email.trim(),
                password: values.password,
                callbackURL: getFrontendCallbackUrl("/?auth=login_success"),
            });

            if (signInRes.error) {
                toast.fromApiError(signInRes.error, {
                    fallback: "Invalid email or password. Please try again.",
                });
            }

            // No manual toast or router navigation here.
            // Better Auth handles the callback redirect.
        } catch (err) {
            toast.fromApiError(err, {
                fallback: "Something went wrong during login.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };


    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true);

        try {
            const callbackURL = getFrontendCallbackUrl("/?auth=google_success");

            const signInRes = await authClient.signIn.social({
                provider: "google",
                callbackURL,
            });

            if (signInRes?.error) {
                toast.fromApiError(signInRes.error, {
                    fallback: "Google login failed. Please try again.",
                });

                setIsGoogleLoading(false);
            }
        } catch (err) {
            toast.fromApiError(err, {
                fallback: "Google login failed. Please try again.",
            });

            setIsGoogleLoading(false);
        }
    };

    return (
        <MotionConfig reducedMotion="user">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative mx-auto w-full max-w-6xl"
            >
                <div className="grid overflow-hidden rounded-[28px] border border-border bg-card shadow-xl lg:grid-cols-[0.8fr_1.2fr]">

                    {/* ================= LEFT BRAND PANEL ================= */}

                    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/80 p-8 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-10">
                        {/* Background animations */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <motion.div
                                animate={{
                                    x: [0, 18, 0],
                                    y: [0, -18, 0],
                                }}
                                transition={{
                                    duration: 9,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="absolute -right-20 top-16 size-72 rounded-full bg-white/10 blur-3xl"
                            />

                            <motion.div
                                animate={{
                                    x: [0, -15, 0],
                                    y: [0, 18, 0],
                                }}
                                transition={{
                                    duration: 11,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="absolute -bottom-20 -left-16 size-64 rounded-full bg-white/10 blur-3xl"
                            />

                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.10),transparent_40%)]" />
                        </div>

                        {/* Brand */}
                        <div className="relative z-10">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-3"
                            >
                                <div className="flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur">
                                    <ShoppingBag className="size-5" />
                                </div>

                                <div>
                                    <span className="text-xl font-bold tracking-tight">
                                        Bechedaw
                                    </span>

                                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] opacity-70">
                                        Community Marketplace
                                    </p>
                                </div>
                            </Link>

                            {/* Main content */}
                            <motion.div
                                initial={{ opacity: 0, x: -14 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                    delay: 0.15,
                                    duration: 0.5,
                                }}
                                className="mt-16"
                            >
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur">
                                    <Sparkles className="size-3.5" />
                                    Great to have you back
                                </span>

                                <h2 className="mt-6 max-w-sm text-4xl font-bold leading-[1.15] tracking-tight xl:text-[42px]">
                                    Your marketplace journey continues here.
                                </h2>

                                <p className="mt-5 max-w-sm text-sm leading-7 text-primary-foreground/75">
                                    Sign in to discover great deals, connect
                                    with the community, and manage your
                                    marketplace activities.
                                </p>
                            </motion.div>

                            {/* Marketplace cards */}
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: 0.3,
                                    duration: 0.5,
                                }}
                                className="mt-12 rounded-2xl border border-white/15 bg-white/10 p-5 shadow-lg backdrop-blur-md"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-primary-foreground/65">
                                            YOUR COMMUNITY MARKETPLACE
                                        </p>

                                        <p className="mt-1 text-base font-semibold">
                                            Buy. Sell. Reuse.
                                        </p>
                                    </div>

                                    <div className="flex size-10 items-center justify-center rounded-xl bg-white/15">
                                        <PackageCheck className="size-5" />
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-white/10 p-3">
                                        <ShoppingBag className="size-5" />

                                        <p className="mt-3 text-sm font-semibold">
                                            Shop
                                        </p>

                                        <p className="mt-1 text-[11px] leading-5 text-primary-foreground/70">
                                            Discover and purchase quality
                                            pre-owned products.
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white/10 p-3">
                                        <Store className="size-5" />

                                        <p className="mt-3 text-sm font-semibold">
                                            Sell
                                        </p>

                                        <p className="mt-1 text-[11px] leading-5 text-primary-foreground/70">
                                            Manage your store and reach
                                            more buyers.
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Trust indicators */}
                        <div className="relative z-10 mt-10 space-y-3">
                            <div className="flex items-center gap-2 text-xs text-primary-foreground/80">
                                <ShieldCheck className="size-4 shrink-0" />
                                Secure authentication
                            </div>

                            <div className="flex items-center gap-2 text-xs text-primary-foreground/80">
                                <BadgeCheck className="size-4 shrink-0" />
                                Trusted community marketplace
                            </div>

                            <div className="border-t border-white/15 pt-5 text-xs text-primary-foreground/60">
                                Buy smarter. Sell responsibly. Reuse more.
                            </div>
                        </div>
                    </aside>

                    {/* ================= RIGHT LOGIN FORM ================= */}

                    <section className="flex min-w-0 flex-col justify-center p-5 sm:p-8 lg:p-10 xl:p-12">
                        {/* Header */}
                        <div className="mb-8">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                                    <Sparkles className="size-3" />
                                    Welcome back
                                </span>

                                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <ShieldCheck className="size-3.5 text-primary" />
                                    Secure login
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                Sign in to Bechedaw
                            </h1>

                            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                                Access your account and continue exploring
                                your community marketplace.
                            </p>
                        </div>

                        {/* Form */}
                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="space-y-5"
                        >
                            {/* Email */}
                            <div className="space-y-2">
                                <Label htmlFor="email">
                                    Email Address *
                                </Label>

                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    disabled={isBusy}
                                    value={values.email}
                                    onChange={(e) =>
                                        updateField("email", e.target.value)
                                    }
                                    aria-invalid={!!errors.email}
                                    className={inputClass}
                                />

                                {errors.email && (
                                    <p className="text-xs text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">
                                        Password *
                                    </Label>
                                </div>

                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        disabled={isBusy}
                                        value={values.password}
                                        onChange={(e) =>
                                            updateField("password", e.target.value)
                                        }
                                        aria-invalid={!!errors.password}
                                        className={cn(inputClass, "pr-11")}
                                    />

                                    <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="size-4" />
                                        ) : (
                                            <Eye className="size-4" />
                                        )}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="text-xs text-destructive">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Email login */}
                            <Button
                                type="submit"
                                disabled={isBusy}
                                className="h-11 w-full rounded-xl font-semibold"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight className="ml-2 size-4" />
                                    </>
                                )}
                            </Button>

                            {/* Divider */}
                            <div className="relative flex items-center">
                                <div className="flex-1 border-t border-border" />

                                <span className="px-4 text-xs text-muted-foreground">
                                    OR CONTINUE WITH
                                </span>

                                <div className="flex-1 border-t border-border" />
                            </div>

                            {/* Google login */}
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isBusy}
                                onClick={handleGoogleLogin}
                                className="h-11 w-full rounded-xl font-medium"
                            >
                                {isGoogleLoading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Connecting to Google...
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            className="mr-2 size-4"
                                            viewBox="0 0 24 24"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fill="#4285F4"
                                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.31v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.09Z"
                                            />
                                            <path
                                                fill="#34A853"
                                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
                                            />
                                            <path
                                                fill="#FBBC05"
                                                d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z"
                                            />
                                            <path
                                                fill="#EA4335"
                                                d="M12 4.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.5 10.5 0 0 0 12 0a11 11 0 0 0-9.85 7.06l3.69 2.84C6.71 7.3 9.14 4.36 12 4.36Z"
                                            />
                                        </svg>
                                        Continue with Google
                                    </>
                                )}
                            </Button>

                            {/* Register link */}
                            <p className="pt-3 text-center text-xs text-muted-foreground">
                                Don&apos;t have an account?{" "}
                                <Link
                                    href="/register"
                                    className="font-semibold text-primary transition-colors hover:underline"
                                >
                                    Create an account
                                </Link>
                            </p>
                        </form>

                        {/* Mobile trust indicator */}
                        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-muted-foreground lg:hidden">
                            <ShieldCheck className="size-3.5 text-primary" />
                            Your account is protected with secure authentication.
                        </div>
                    </section>
                </div>
            </motion.div>
        </MotionConfig>
    );
}
