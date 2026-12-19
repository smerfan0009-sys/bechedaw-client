
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
    ShoppingBag,
    Store,
    Eye,
    EyeOff,
    CheckCircle2,
    Circle,
    Loader2,
    AlertCircle,
    ShieldCheck,
    ImageIcon,
    FileCheck2,
    ArrowRight,
    Sparkles,
    PackageCheck,
    BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";

import {
    registerSchema,
    type RegisterFormValues,
} from "@/lib/validations";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<keyof RegisterFormValues, string>>;

const INITIAL_VALUES: RegisterFormValues = {
    name: "",
    email: "",
    password: "",
    profileImage: "",
    phone: "",
    address: "",
    role: "user",
    businessName: "",
    businessDescription: "",
    nidOrDocument: "",
};

const inputClass =
    "h-10 rounded-xl border-input bg-background/80 transition-all focus-visible:ring-2 focus-visible:ring-primary/20";

export function RegisterForm() {
    const router = useRouter();

    const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [serverError, setServerError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const passwordChecks = [
        {
            label: "6+ characters",
            passed: values.password.length >= 6,
        },
        {
            label: "Uppercase letter",
            passed: /[A-Z]/.test(values.password),
        },
        {
            label: "Lowercase letter",
            passed: /[a-z]/.test(values.password),
        },
    ];

    const updateField = <K extends keyof RegisterFormValues>(
        field: K,
        value: RegisterFormValues[K]
    ) => {
        setValues((prev) => ({ ...prev, [field]: value }));

        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }

        if (serverError) setServerError(null);
    };

    const handleRoleChange = (role: "user" | "seller") => {
        setValues((prev) => ({ ...prev, role }));

        setErrors((prev) => ({
            ...prev,
            role: undefined,
            businessName: undefined,
            businessDescription: undefined,
            nidOrDocument: undefined,
        }));

        if (serverError) setServerError(null);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setServerError(null);

        const parsed = registerSchema.safeParse(values);

        if (!parsed.success) {
            const nextErrors: FieldErrors = {};

            for (const issue of parsed.error.issues) {
                const key = issue.path[0] as
                    | keyof RegisterFormValues
                    | undefined;

                if (key && !nextErrors[key]) {
                    nextErrors[key] = issue.message;
                }
            }

            setErrors(nextErrors);
            return;
        }

        const data = parsed.data;
        setIsSubmitting(true);

        try {
            // 1. Create account through BetterAuth
            const signUpRes = await authClient.signUp.email({
                email: data.email,
                password: data.password,
                name: data.name,
                image: data.profileImage || undefined,
                ...({
                    role: data.role,
                    sellerStatus:
                        data.role === "seller" ? "pending" : undefined,
                    phone: data.phone || undefined,
                    address: data.address || undefined,
                    businessName:
                        data.role === "seller"
                            ? data.businessName
                            : undefined,
                    businessDescription:
                        data.role === "seller"
                            ? data.businessDescription
                            : undefined,
                } as Record<string, unknown>),
            });

            if (signUpRes.error) {
                const msg =
                    signUpRes.error.message ||
                    "Could not create your account. Please check your details.";

                setServerError(msg);
                toast.error(msg);
                return;
            }

            // 2. Submit seller application
            if (data.role === "seller") {
                const apiBase = process.env.NEXT_PUBLIC_API_URL || "";

                const appRes = await fetch(
                    `${apiBase}/api/seller-applications`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        credentials: "include",
                        body: JSON.stringify({
                            businessName: data.businessName,
                            businessDescription: data.businessDescription,
                            nidOrDocument: data.nidOrDocument,
                        }),
                    }
                );

                if (!appRes.ok) {
                    const errBody = await appRes.json().catch(() => null);

                    throw new Error(
                        errBody?.message ||
                        "Account created, but seller application submission failed. You can resubmit from your dashboard."
                    );
                }

                toast.success(
                    "Seller account created! Your application is pending admin approval."
                );

                router.push("/dashboard/user");
                router.refresh();
                return;
            }

            toast.success("Welcome to Bechedaw! Your buyer account is ready.");

            router.push("/dashboard/user");
            router.refresh();
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Something went wrong during registration.";

            setServerError(message);
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleSignUp = async () => {
        setIsGoogleLoading(true);
        setServerError(null);

        try {
            await authClient.signIn.social({
                provider: "google",
                callbackURL: "/dashboard/user",
            });
        } catch {
            setServerError("Google sign-up failed. Please try again.");
            setIsGoogleLoading(false);
        }
    };

    const isBusy = isSubmitting || isGoogleLoading;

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

                        {/* Animated background elements */}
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

                        <div className="relative z-10">

                            {/* Brand */}
                            <Link href="/" className="inline-flex items-center gap-3">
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
                                transition={{ delay: 0.15, duration: 0.5 }}
                                className="mt-16"
                            >
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur">
                                    <Sparkles className="size-3.5" />
                                    A smarter way to buy & sell
                                </span>

                                <h2 className="mt-6 max-w-sm text-4xl font-bold leading-[1.15] tracking-tight xl:text-[42px]">
                                    Give pre-owned products a new home.
                                </h2>

                                <p className="mt-5 max-w-sm text-sm leading-7 text-primary-foreground/75">
                                    Join a community marketplace where
                                    people connect, discover great deals,
                                    and give products a second life.
                                </p>
                            </motion.div>

                            {/* Marketplace feature card */}
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3, duration: 0.5 }}
                                className="mt-12 rounded-2xl border border-white/15 bg-white/10 p-5 shadow-lg backdrop-blur-md"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-primary-foreground/65">
                                            YOUR MARKETPLACE JOURNEY
                                        </p>
                                        <p className="mt-1 text-base font-semibold">
                                            One account. Two possibilities.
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
                                            Discover and buy pre-owned products.
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white/10 p-3">
                                        <Store className="size-5" />
                                        <p className="mt-3 text-sm font-semibold">
                                            Sell
                                        </p>
                                        <p className="mt-1 text-[11px] leading-5 text-primary-foreground/70">
                                            Apply to become a verified seller.
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Trust indicators */}
                        <div className="relative z-10 mt-10 space-y-3">
                            <div className="flex items-center gap-2 text-xs text-primary-foreground/80">
                                <ShieldCheck className="size-4 shrink-0" />
                                Secure account registration
                            </div>

                            <div className="flex items-center gap-2 text-xs text-primary-foreground/80">
                                <BadgeCheck className="size-4 shrink-0" />
                                Admin-reviewed seller applications
                            </div>

                            <div className="border-t border-white/15 pt-5 text-xs text-primary-foreground/60">
                                Buy smarter. Sell responsibly. Reuse more.
                            </div>
                        </div>
                    </aside>

                    {/* ================= RIGHT REGISTER FORM ================= */}

                    <section className="min-w-0 p-5 sm:p-7 lg:p-8 xl:p-10">

                        {/* Header */}
                        <div className="mb-6">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                                    <Sparkles className="size-3" />
                                    Create account
                                </span>

                                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <ShieldCheck className="size-3.5 text-primary" />
                                    Secure signup
                                </span>
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                Join Bechedaw
                            </h1>

                            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                                Create your account and become part of our
                                growing community marketplace.
                            </p>
                        </div>

                        {/* Server Error */}
                        <AnimatePresence>
                            {serverError && (
                                <motion.div
                                    initial={{ opacity: 0, y: -8, height: 0 }}
                                    animate={{ opacity: 1, y: 0, height: "auto" }}
                                    exit={{ opacity: 0, y: -8, height: 0 }}
                                    role="alert"
                                    className="mb-5 overflow-hidden"
                                >
                                    <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive">
                                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                        <span>{serverError}</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="space-y-4"
                        >

                            {/* Role Selection */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-semibold">
                                        Choose account type
                                    </Label>

                                    <span className="text-[11px] text-muted-foreground">
                                        Select one
                                    </span>
                                </div>

                                <div
                                    role="radiogroup"
                                    aria-label="Account role"
                                    className="grid grid-cols-2 gap-3"
                                >
                                    <motion.button
                                        type="button"
                                        role="radio"
                                        aria-checked={values.role === "user"}
                                        disabled={isBusy}
                                        onClick={() => handleRoleChange("user")}
                                        whileHover={!isBusy ? { y: -2 } : undefined}
                                        whileTap={!isBusy ? { scale: 0.98 } : undefined}
                                        transition={{
                                            type: "spring",
                                            stiffness: 350,
                                            damping: 25,
                                        }}
                                        className={cn(
                                            "rounded-xl border p-3.5 text-left transition-all duration-200",
                                            values.role === "user"
                                                ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30"
                                                : "border-border bg-background/70 hover:border-primary/40 hover:bg-accent/50"
                                        )}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div
                                                className={cn(
                                                    "flex size-9 items-center justify-center rounded-xl transition-colors",
                                                    values.role === "user"
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-muted text-muted-foreground"
                                                )}
                                            >
                                                <ShoppingBag className="size-4" />
                                            </div>

                                            <div
                                                className={cn(
                                                    "flex size-4 items-center justify-center rounded-full border",
                                                    values.role === "user"
                                                        ? "border-primary bg-primary"
                                                        : "border-muted-foreground/40"
                                                )}
                                            >
                                                {values.role === "user" && (
                                                    <CheckCircle2 className="size-3 text-primary-foreground" />
                                                )}
                                            </div>
                                        </div>

                                        <p className="mt-3 text-sm font-semibold">
                                            Buy Products
                                        </p>

                                        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                                            Browse, purchase and review items.
                                        </p>
                                    </motion.button>

                                    <motion.button
                                        type="button"
                                        role="radio"
                                        aria-checked={values.role === "seller"}
                                        disabled={isBusy}
                                        onClick={() => handleRoleChange("seller")}
                                        whileHover={!isBusy ? { y: -2 } : undefined}
                                        whileTap={!isBusy ? { scale: 0.98 } : undefined}
                                        transition={{
                                            type: "spring",
                                            stiffness: 350,
                                            damping: 25,
                                        }}
                                        className={cn(
                                            "rounded-xl border p-3.5 text-left transition-all duration-200",
                                            values.role === "seller"
                                                ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30"
                                                : "border-border bg-background/70 hover:border-primary/40 hover:bg-accent/50"
                                        )}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div
                                                className={cn(
                                                    "flex size-9 items-center justify-center rounded-xl transition-colors",
                                                    values.role === "seller"
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-muted text-muted-foreground"
                                                )}
                                            >
                                                <Store className="size-4" />
                                            </div>

                                            <div
                                                className={cn(
                                                    "flex size-4 items-center justify-center rounded-full border",
                                                    values.role === "seller"
                                                        ? "border-primary bg-primary"
                                                        : "border-muted-foreground/40"
                                                )}
                                            >
                                                {values.role === "seller" && (
                                                    <CheckCircle2 className="size-3 text-primary-foreground" />
                                                )}
                                            </div>
                                        </div>

                                        <p className="mt-3 text-sm font-semibold">
                                            Sell Products
                                        </p>

                                        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                                            Apply to become a verified seller.
                                        </p>
                                    </motion.button>
                                </div>

                                {errors.role && (
                                    <p className="text-xs text-destructive">
                                        {errors.role}
                                    </p>
                                )}
                            </div>

                            {/* Name and Email */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="name">
                                        Full Name *
                                    </Label>

                                    <Input
                                        id="name"
                                        type="text"
                                        autoComplete="name"
                                        placeholder="e.g. S.M. Erfan"
                                        disabled={isBusy}
                                        value={values.name}
                                        onChange={(e) =>
                                            updateField("name", e.target.value)
                                        }
                                        aria-invalid={!!errors.name}
                                        className={inputClass}
                                    />

                                    {errors.name && (
                                        <p className="text-xs text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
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
                            </div>

                            {/* Password and Profile Image */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="password">
                                        Password *
                                    </Label>

                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            placeholder="Create a strong password"
                                            disabled={isBusy}
                                            value={values.password}
                                            onChange={(e) =>
                                                updateField("password", e.target.value)
                                            }
                                            aria-invalid={!!errors.password}
                                            className={cn(inputClass, "pr-10")}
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
                                            className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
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

                                    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                                        {passwordChecks.map((item) => (
                                            <div
                                                key={item.label}
                                                className={cn(
                                                    "flex items-center gap-1 text-[10px] transition-colors",
                                                    item.passed
                                                        ? "text-primary"
                                                        : "text-muted-foreground"
                                                )}
                                            >
                                                {item.passed ? (
                                                    <CheckCircle2 className="size-3" />
                                                ) : (
                                                    <Circle className="size-3" />
                                                )}

                                                {item.label}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="profileImage"
                                        className="flex items-center gap-1.5"
                                    >
                                        <ImageIcon className="size-3.5 text-muted-foreground" />
                                        Profile Image URL
                                    </Label>

                                    <Input
                                        id="profileImage"
                                        type="url"
                                        placeholder="https://example.com/avatar.jpg"
                                        disabled={isBusy}
                                        value={values.profileImage}
                                        onChange={(e) =>
                                            updateField("profileImage", e.target.value)
                                        }
                                        aria-invalid={!!errors.profileImage}
                                        className={inputClass}
                                    />

                                    {errors.profileImage && (
                                        <p className="text-xs text-destructive">
                                            {errors.profileImage}
                                        </p>
                                    )}

                                    <p className="pt-1 text-[10px] text-muted-foreground">
                                        Optional. You can add this later.
                                    </p>
                                </div>
                            </div>

                            {/* Phone and Address */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="phone">
                                        Phone Number
                                    </Label>

                                    <Input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        placeholder="01XXXXXXXXX"
                                        disabled={isBusy}
                                        value={values.phone}
                                        onChange={(e) =>
                                            updateField("phone", e.target.value)
                                        }
                                        aria-invalid={!!errors.phone}
                                        className={inputClass}
                                    />

                                    {errors.phone && (
                                        <p className="text-xs text-destructive">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="address">
                                        Area / Delivery Address
                                    </Label>

                                    <Input
                                        id="address"
                                        type="text"
                                        autoComplete="street-address"
                                        placeholder="e.g. Khilgaon, Dhaka"
                                        disabled={isBusy}
                                        value={values.address}
                                        onChange={(e) =>
                                            updateField("address", e.target.value)
                                        }
                                        aria-invalid={!!errors.address}
                                        className={inputClass}
                                    />

                                    {errors.address && (
                                        <p className="text-xs text-destructive">
                                            {errors.address}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* ================= SELLER APPLICATION ================= */}

                            <AnimatePresence initial={false}>
                                {values.role === "seller" && (
                                    <motion.div
                                        key="seller-fields"
                                        initial={{
                                            opacity: 0,
                                            height: 0,
                                            y: -8,
                                        }}
                                        animate={{
                                            opacity: 1,
                                            height: "auto",
                                            y: 0,
                                        }}
                                        exit={{
                                            opacity: 0,
                                            height: 0,
                                            y: -8,
                                        }}
                                        transition={{
                                            duration: 0.3,
                                            ease: "easeInOut",
                                        }}
                                        className="overflow-hidden"
                                    >
                                        <div className="space-y-3 rounded-2xl border border-primary/25 bg-primary/[0.04] p-4">

                                            {/* Seller section header */}
                                            <div className="flex items-start gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                    <ShieldCheck className="size-4" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-semibold">
                                                        Seller Verification
                                                    </p>

                                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                                        Your application will start in{" "}
                                                        <span className="font-semibold text-primary">
                                                            pending
                                                        </span>{" "}
                                                        status. Product listing becomes
                                                        available after admin approval.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                {/* Business Name */}
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="businessName">
                                                        Business / Shop Name *
                                                    </Label>

                                                    <Input
                                                        id="businessName"
                                                        type="text"
                                                        placeholder="Dhaka Gadget Corner"
                                                        disabled={isBusy}
                                                        value={values.businessName}
                                                        onChange={(e) =>
                                                            updateField(
                                                                "businessName",
                                                                e.target.value
                                                            )
                                                        }
                                                        aria-invalid={!!errors.businessName}
                                                        className={inputClass}
                                                    />

                                                    {errors.businessName && (
                                                        <p className="text-xs text-destructive">
                                                            {errors.businessName}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* NID */}
                                                <div className="space-y-1.5">
                                                    <Label
                                                        htmlFor="nidOrDocument"
                                                        className="flex items-center gap-1.5"
                                                    >
                                                        <FileCheck2 className="size-3.5 text-primary" />
                                                        NID / Document *
                                                    </Label>

                                                    <Input
                                                        id="nidOrDocument"
                                                        type="text"
                                                        placeholder="NID number or document URL"
                                                        disabled={isBusy}
                                                        value={values.nidOrDocument}
                                                        onChange={(e) =>
                                                            updateField(
                                                                "nidOrDocument",
                                                                e.target.value
                                                            )
                                                        }
                                                        aria-invalid={!!errors.nidOrDocument}
                                                        className={inputClass}
                                                    />

                                                    {errors.nidOrDocument && (
                                                        <p className="text-xs text-destructive">
                                                            {errors.nidOrDocument}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Business Description */}
                                            <div className="space-y-1.5">
                                                <Label htmlFor="businessDescription">
                                                    What will you sell? *
                                                </Label>

                                                <Textarea
                                                    id="businessDescription"
                                                    rows={2}
                                                    placeholder="Describe your products, categories and the condition of items you plan to list..."
                                                    disabled={isBusy}
                                                    value={values.businessDescription}
                                                    onChange={(e) =>
                                                        updateField(
                                                            "businessDescription",
                                                            e.target.value
                                                        )
                                                    }
                                                    aria-invalid={
                                                        !!errors.businessDescription
                                                    }
                                                    className="min-h-20 resize-y rounded-xl border-input bg-background/80 focus-visible:ring-2 focus-visible:ring-primary/20"
                                                />

                                                {errors.businessDescription && (
                                                    <p className="text-xs text-destructive">
                                                        {errors.businessDescription}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* ================= ACTION BUTTONS ================= */}

                            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                                <Button
                                    type="submit"
                                    disabled={isBusy}
                                    className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
                                >
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">
                                            <Loader2 className="size-4 animate-spin" />
                                            {values.role === "seller"
                                                ? "Submitting Application..."
                                                : "Creating Account..."}
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            {values.role === "seller"
                                                ? "Create Seller Account"
                                                : "Create Buyer Account"}

                                            <ArrowRight className="size-4" />
                                        </span>
                                    )}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={isBusy}
                                    onClick={handleGoogleSignUp}
                                    className="h-11 w-full rounded-xl border-border bg-background text-sm font-medium hover:bg-accent"
                                >
                                    {isGoogleLoading ? (
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                    ) : (
                                        <svg
                                            className="mr-2 size-4"
                                            viewBox="0 0 24 24"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fill="currentColor"
                                                d="M21.35 11.1H12v2.98h5.35c-.23 1.48-1.72 4.35-5.35 4.35-3.22 0-5.85-2.67-5.85-5.95S8.78 6.53 12 6.53c1.84 0 3.07.78 3.77 1.45l2.57-2.48C16.69 3.96 14.55 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.65-3.65 8.65-8.8 0-.59-.07-1.04-.3-1.1Z"
                                            />
                                        </svg>
                                    )}

                                    Continue with Google
                                </Button>
                            </div>
                        </form>

                        {/* Login link */}
                        <div className="mt-6 border-t border-border pt-5">
                            <p className="text-center text-sm text-muted-foreground">
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="font-semibold text-primary underline-offset-4 transition-colors hover:underline"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </section>
                </div>
            </motion.div>
        </MotionConfig>
    );
}
