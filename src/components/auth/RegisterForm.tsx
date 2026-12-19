"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import {
    ShoppingBag,
    Store,
    Eye,
    EyeOff,
    CheckCircle2,
    Circle,
    Loader2,
    ShieldCheck,
    ImageIcon,
    ArrowRight,
    Sparkles,
    PackageCheck,
    BadgeCheck,
    Link2,
    Upload,
    X,
} from "lucide-react";
import { toast } from "@/lib/toast";

import {
    registerSchema,
    type RegisterFormValues,
} from "@/lib/validations";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import Image from "next/image";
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

function getApiUrl(path: string) {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

    if (apiBase) {
        return apiBase.endsWith("/api") && cleanPath.startsWith("/api/")
            ? `${apiBase}${cleanPath.slice(4)}`
            : `${apiBase}${cleanPath}`;
    }

    const serverBase = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/+$/, "");
    return serverBase ? `${serverBase}${cleanPath}` : cleanPath;
}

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

export function RegisterForm() {
    const router = useRouter();

    const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [accountCreatedPendingApp, setAccountCreatedPendingApp] =
        useState(false);

    const passwordChecks = [
        { label: "6+ characters", passed: values.password.length >= 6 },
        { label: "Uppercase letter", passed: /[A-Z]/.test(values.password) },
        { label: "Lowercase letter", passed: /[a-z]/.test(values.password) },
    ];

    const updateField = <K extends keyof RegisterFormValues>(
        field: K,
        value: RegisterFormValues[K]
    ) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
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
    };

    const submitSellerApplication = async (data: RegisterFormValues) => {
        const endpoint = getApiUrl("/api/seller-applications");
        const appRes = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                businessName: data.businessName,
                businessDescription: data.businessDescription,
                nidOrDocument: data.nidOrDocument,
            }),
        });

        if (!appRes.ok) {
            const errBody = await appRes.json().catch(() => null);
            const apiErr = new Error(
                errBody?.error?.message ||
                errBody?.message ||
                "Seller application submission failed. You can retry below or from your dashboard."
            );
            (apiErr as Error & { payload?: unknown }).payload = errBody;
            throw apiErr;
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const parsed = registerSchema.safeParse(values);
        if (!parsed.success) {
            const nextErrors: FieldErrors = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0] as keyof RegisterFormValues | undefined;
                if (key && !nextErrors[key]) {
                    nextErrors[key] = issue.message;
                }
            }
            setErrors(nextErrors);
            toast.error("Please check the highlighted fields.", undefined, "register-validation");
            return;
        }

        const data = parsed.data;
        setIsSubmitting(true);

        try {
            if (!accountCreatedPendingApp) {
                const signUpRes = await authClient.signUp.email({
                    email: data.email,
                    password: data.password,
                    name: data.name,
                    image: data.profileImage || undefined,
                    ...({
                        phone: data.phone || undefined,
                        address: data.address || undefined,
                    } as Record<string, unknown>),
                });

                if (signUpRes.error) {
                    toast.fromApiError(signUpRes.error, {
                        fallback: "Could not create your account. Please check your details.",
                    });
                    return;
                }
            }

            if (data.role === "seller") {
                try {
                    await submitSellerApplication(data);
                } catch (appErr) {
                    setAccountCreatedPendingApp(true);
                    const payload = (appErr as { payload?: unknown })?.payload;
                    toast.fromApiError(payload ?? appErr, {
                        fallback: "Account created, but seller application failed.",
                    });
                    return;
                }

                toast.success(
                    "Seller account created! Your application is pending admin approval."
                );
                router.push("/");
                router.refresh();
                return;
            }

            toast.success("Welcome to Bechedaw! Your buyer account is ready.");
            router.push("/");
            router.refresh();
        } catch (err) {
            toast.fromApiError(err, {
                fallback: "Something went wrong during registration.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleSignUp = async () => {
        setIsGoogleLoading(true);

        try {
            const isHttps =
                typeof window !== "undefined" &&
                window.location.protocol === "https:";
            const secureAttr = isHttps ? "; Secure" : "";

            document.cookie = `bechedaw_signup_role=${values.role}; path=/; max-age=600; SameSite=Lax${secureAttr}`;

            const callbackURL = getFrontendCallbackUrl(
                `/?auth=google_success&role=${values.role}`
            );

            const signInRes = await authClient.signIn.social({
                provider: "google",
                callbackURL,
            });

            if (signInRes?.error) {
                toast.fromApiError(signInRes.error, {
                    fallback: "Google sign-up failed. Please try again.",
                });
                setIsGoogleLoading(false);
            }
        } catch (err) {
            toast.fromApiError(err, {
                fallback: "Google sign-up failed. Please try again.",
            });
            setIsGoogleLoading(false);
        }
    };

    const [imageMode, setImageMode] = useState<"url" | "upload">("url");
    const [isDragging, setIsDragging] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        values.profileImage || null
    );
    const [imageLoadError, setImageLoadError] = useState(false);

    const isBusy =
        isSubmitting ||
        isGoogleLoading ||
        isUploadingAvatar;

    const switchImageMode = (mode: "url" | "upload") => {
        setImageMode(mode);
        setIsDragging(false);
        setImageLoadError(false);
        setErrors((prev) => ({ ...prev, profileImage: undefined }));
    };

    const clearAvatar = () => {
        if (avatarPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(avatarPreview);
        }
        setAvatarPreview(null);
        setImageLoadError(false);
        updateField("profileImage", "");
        setErrors((prev) => ({ ...prev, profileImage: undefined }));
    };

    const processAvatarFile = async (file?: File) => {
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.type)) {
            setErrors((prev) => ({
                ...prev,
                profileImage: "Only JPEG, PNG, or WebP images are allowed.",
            }));
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrors((prev) => ({
                ...prev,
                profileImage: "Image size must be 5MB or smaller.",
            }));
            return;
        }

        if (avatarPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(avatarPreview);
        }

        const localUrl = URL.createObjectURL(file);
        setAvatarPreview(localUrl);
        setImageLoadError(false);
        setErrors((prev) => ({ ...prev, profileImage: undefined }));
        setIsUploadingAvatar(true);

        try {
            const formData = new FormData();
            formData.append("image", file);

            const res = await fetch(getApiUrl("/api/upload/avatar"), {
                method: "POST",
                credentials: "include",
                body: formData,
            });
            const data = await res.json();
            if (!res.ok || !data?.success || !data?.data?.url) {
                throw new Error(data?.error?.message || "Failed to upload avatar");
            }

            updateField("profileImage", data.data.url);
        } catch (err) {
            setErrors((prev) => ({
                ...prev,
                profileImage: err instanceof Error ? err.message : "Upload failed",
            }));
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        processAvatarFile(e.target.files?.[0]);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (isBusy || isUploadingAvatar || accountCreatedPendingApp) return;
        processAvatarFile(e.dataTransfer.files?.[0]);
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
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <motion.div
                                animate={{ x: [0, 18, 0], y: [0, -18, 0] }}
                                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -right-20 top-16 size-72 rounded-full bg-white/10 blur-3xl"
                            />
                            <motion.div
                                animate={{ x: [0, -15, 0], y: [0, 18, 0] }}
                                transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -bottom-20 -left-16 size-64 rounded-full bg-white/10 blur-3xl"
                            />
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.10),transparent_40%)]" />
                        </div>

                        <div className="relative z-10">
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
                                    Join a community marketplace where people connect,
                                    discover great deals, and give products a second life.
                                </p>
                            </motion.div>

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
                                        <p className="mt-3 text-sm font-semibold">Shop</p>
                                        <p className="mt-1 text-[11px] leading-5 text-primary-foreground/70">
                                            Discover and buy pre-owned products.
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-white/10 p-3">
                                        <Store className="size-5" />
                                        <p className="mt-3 text-sm font-semibold">Sell</p>
                                        <p className="mt-1 text-[11px] leading-5 text-primary-foreground/70">
                                            Apply to become a verified seller.
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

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
                                Create your account and become part of our growing
                                community marketplace.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                                    {(
                                        [
                                            {
                                                role: "user" as const,
                                                title: "Buy Products",
                                                desc: "Browse, purchase and review items.",
                                                Icon: ShoppingBag,
                                            },
                                            {
                                                role: "seller" as const,
                                                title: "Sell Products",
                                                desc: "Apply to become a verified seller.",
                                                Icon: Store,
                                            },
                                        ] as const
                                    ).map(({ role, title, desc, Icon }) => {
                                        const selected = values.role === role;
                                        return (
                                            <motion.button
                                                key={role}
                                                type="button"
                                                role="radio"
                                                aria-checked={selected}
                                                disabled={isBusy}
                                                onClick={() => handleRoleChange(role)}
                                                whileHover={!isBusy ? { y: -2 } : undefined}
                                                whileTap={!isBusy ? { scale: 0.98 } : undefined}
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 350,
                                                    damping: 25,
                                                }}
                                                className={cn(
                                                    "rounded-xl border p-3.5 text-left transition-all duration-200",
                                                    selected
                                                        ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30"
                                                        : "border-border bg-background/70 hover:border-primary/40 hover:bg-accent/50"
                                                )}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div
                                                        className={cn(
                                                            "flex size-9 items-center justify-center rounded-xl transition-colors",
                                                            selected
                                                                ? "bg-primary text-primary-foreground"
                                                                : "bg-muted text-muted-foreground"
                                                        )}
                                                    >
                                                        <Icon className="size-4" />
                                                    </div>
                                                    <div
                                                        className={cn(
                                                            "flex size-4 items-center justify-center rounded-full border",
                                                            selected
                                                                ? "border-primary bg-primary"
                                                                : "border-muted-foreground/40"
                                                        )}
                                                    >
                                                        {selected && (
                                                            <CheckCircle2 className="size-3 text-primary-foreground" />
                                                        )}
                                                    </div>
                                                </div>

                                                <p className="mt-3 text-sm font-semibold">
                                                    {title}
                                                </p>
                                                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                                                    {desc}
                                                </p>
                                            </motion.button>
                                        );
                                    })}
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
                                    <Label htmlFor="name">Full Name *</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        autoComplete="name"
                                        placeholder="e.g. S.M. Erfan"
                                        disabled={isBusy || accountCreatedPendingApp}
                                        value={values.name}
                                        onChange={(e) => updateField("name", e.target.value)}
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
                                    <Label htmlFor="email">Email Address *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="you@example.com"
                                        disabled={isBusy || accountCreatedPendingApp}
                                        value={values.email}
                                        onChange={(e) => updateField("email", e.target.value)}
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
                                {/* Left: Password Field */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="password">Password *</Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            placeholder="Create a strong password"
                                            disabled={isBusy || accountCreatedPendingApp}
                                            value={values.password}
                                            onChange={(e) => updateField("password", e.target.value)}
                                            aria-invalid={!!errors.password}
                                            className={cn(inputClass, "pr-10")}
                                        />
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="size-4" />
                                            ) : (
                                                <Eye className="size-4" />
                                            )}
                                        </button>
                                    </div>

                                    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                                        {passwordChecks.map((check) => (
                                            <span
                                                key={check.label}
                                                className={cn(
                                                    "inline-flex items-center gap-1 text-[11px]",
                                                    check.passed ? "text-primary" : "text-muted-foreground"
                                                )}
                                            >
                                                {check.passed ? (
                                                    <CheckCircle2 className="size-3" />
                                                ) : (
                                                    <Circle className="size-3" />
                                                )}
                                                {check.label}
                                            </span>
                                        ))}
                                    </div>

                                    {errors.password && (
                                        <p className="text-xs text-destructive">{errors.password}</p>
                                    )}
                                </div>

                                {/* Right: Profile Image (URL + Upload Toggle) */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <Label htmlFor={imageMode === "url" ? "profileImage" : "profileImageFile"}>
                                            Profile Image
                                        </Label>

                                        {/* Smooth sliding toggle */}
                                        <div
                                            role="tablist"
                                            aria-label="Profile image mode"
                                            className="relative grid w-[144px] grid-cols-2 rounded-lg border border-border/70 bg-muted/60 p-0.5 text-[11px]"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-background shadow-xs ring-1 ring-border/50 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                                    imageMode === "upload" ? "translate-x-full" : "translate-x-0"
                                                )}
                                            />
                                            <button
                                                type="button"
                                                role="tab"
                                                aria-selected={imageMode === "url"}
                                                disabled={isBusy || accountCreatedPendingApp}
                                                onClick={() => switchImageMode("url")}
                                                className={cn(
                                                    "relative z-10 inline-flex items-center justify-center gap-1 rounded-md py-1 font-medium transition-colors duration-200",
                                                    imageMode === "url"
                                                        ? "text-foreground"
                                                        : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                <Link2 className="size-3" />
                                                URL
                                            </button>
                                            <button
                                                type="button"
                                                role="tab"
                                                aria-selected={imageMode === "upload"}
                                                disabled={isBusy || accountCreatedPendingApp}
                                                onClick={() => switchImageMode("upload")}
                                                className={cn(
                                                    "relative z-10 inline-flex items-center justify-center gap-1 rounded-md py-1 font-medium transition-colors duration-200",
                                                    imageMode === "upload"
                                                        ? "text-foreground"
                                                        : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                <Upload className="size-3" />
                                                Upload
                                            </button>
                                        </div>
                                    </div>

                                    {/* Smooth collapse container */}
                                    <div className="relative overflow-hidden rounded-xl">
                                        {/* URL Mode */}
                                        <div
                                            className={cn(
                                                "grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                                imageMode === "url"
                                                    ? "grid-rows-[1fr] opacity-100"
                                                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                                            )}
                                        >
                                            <div className="min-h-0">
                                                <div className="flex items-center gap-2">
                                                    <div className="relative flex-1">
                                                        <Input
                                                            id="profileImage"
                                                            type="url"
                                                            placeholder="https://example.com/avatar.jpg"
                                                            disabled={isBusy || accountCreatedPendingApp}
                                                            value={values.profileImage}
                                                            onChange={(e) => {
                                                                const nextUrl = e.target.value;
                                                                updateField("profileImage", nextUrl);
                                                                setAvatarPreview(nextUrl.trim() || null);
                                                                setImageLoadError(false);
                                                            }}
                                                            aria-invalid={!!errors.profileImage}
                                                            className={cn(inputClass, "pr-9")}
                                                        />
                                                        <ImageIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                                    </div>

                                                    {values.profileImage && (
                                                        <div className="flex shrink-0 items-center gap-1">
                                                            <div className="relative flex size-9 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                                                                {!imageLoadError ? (
                                                                    <Image
                                                                        src={avatarPreview || values.profileImage}
                                                                        alt="Avatar preview"
                                                                        fill
                                                                        sizes="36px"
                                                                        unoptimized
                                                                        onError={() => setImageLoadError(true)}
                                                                        className="object-cover"
                                                                    />
                                                                ) : (
                                                                    <ImageIcon className="size-4 text-muted-foreground" />
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                disabled={isBusy || accountCreatedPendingApp}
                                                                onClick={clearAvatar}
                                                                aria-label="Clear image URL"
                                                                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                            >
                                                                <X className="size-3.5" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Upload Mode */}
                                        <div
                                            className={cn(
                                                "grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                                imageMode === "upload"
                                                    ? "grid-rows-[1fr] opacity-100"
                                                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                                            )}
                                        >
                                            <div className="min-h-0">
                                                <div
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        if (!isBusy && !isUploadingAvatar && !accountCreatedPendingApp) {
                                                            setIsDragging(true);
                                                        }
                                                    }}
                                                    onDragLeave={() => setIsDragging(false)}
                                                    onDrop={handleDrop}
                                                    className={cn(
                                                        "group flex items-center gap-3 rounded-xl border border-dashed px-3 py-2.5 transition-all duration-200",
                                                        isDragging
                                                            ? "scale-[0.99] border-primary bg-primary/10 ring-2 ring-primary/20"
                                                            : "border-border/80 bg-muted/25 hover:border-primary/50 hover:bg-muted/40",
                                                        (isBusy || isUploadingAvatar || accountCreatedPendingApp) && "opacity-70"
                                                    )}
                                                >
                                                    <input
                                                        id="profileImageFile"
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        disabled={isBusy || isUploadingAvatar || accountCreatedPendingApp}
                                                        onChange={handleAvatarFileChange}
                                                        className="sr-only"
                                                    />

                                                    <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-background">
                                                        {(avatarPreview || values.profileImage) && !imageLoadError ? (
                                                            <Image
                                                                src={avatarPreview || values.profileImage}
                                                                alt="Avatar preview"
                                                                fill
                                                                sizes="40px"
                                                                unoptimized
                                                                onError={() => setImageLoadError(true)}
                                                                className="object-cover"
                                                            />
                                                        ) : (
                                                            <Upload className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                                                        )}

                                                        {isUploadingAvatar && (
                                                            <div className="absolute inset-0 flex items-center justify-center bg-background/75 backdrop-blur-[1px]">
                                                                <Loader2 className="size-4 animate-spin text-primary" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <label htmlFor="profileImageFile" className="min-w-0 flex-1 cursor-pointer">
                                                        <p className="truncate text-xs font-medium text-foreground">
                                                            {isUploadingAvatar
                                                                ? "Uploading avatar..."
                                                                : isDragging
                                                                    ? "Drop image here"
                                                                    : values.profileImage
                                                                        ? "Uploaded — click to replace"
                                                                        : "Drop image or browse"}
                                                        </p>
                                                        <p className="truncate text-[11px] text-muted-foreground">
                                                            {values.profileImage
                                                                ? values.profileImage
                                                                : "JPG, PNG, WebP • Max 5MB"}
                                                        </p>
                                                    </label>

                                                    {(avatarPreview || values.profileImage) && !isUploadingAvatar && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy || accountCreatedPendingApp}
                                                            onClick={clearAvatar}
                                                            aria-label="Remove avatar"
                                                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                                                        >
                                                            <X className="size-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {errors.profileImage && (
                                        <p className="text-xs text-destructive">{errors.profileImage}</p>
                                    )}
                                </div>
                            </div>

                            {/* Seller Application Details */}
                            {values.role === "seller" && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    transition={{ duration: 0.3, ease: "easeOut" }}
                                    className="overflow-hidden"
                                >
                                    <div className="space-y-4 rounded-2xl border border-primary/20 bg-primary/[0.03] p-4 sm:p-5">
                                        <div className="flex items-start gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <Store className="size-5" />
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-semibold">
                                                    Seller Application Details
                                                </h3>
                                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                                    Provide your business information to apply for a
                                                    verified seller account. Admin approval is required.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="businessName">
                                                Business Name *
                                            </Label>

                                            <Input
                                                id="businessName"
                                                type="text"
                                                placeholder="Enter your business name"
                                                disabled={isBusy || accountCreatedPendingApp}
                                                value={values.businessName}
                                                onChange={(e) =>
                                                    updateField("businessName", e.target.value)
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

                                        <div className="space-y-1.5">
                                            <Label htmlFor="businessDescription">
                                                Business Description *
                                            </Label>

                                            <textarea
                                                id="businessDescription"
                                                rows={3}
                                                placeholder="Describe your business and the products you plan to sell..."
                                                disabled={isBusy || accountCreatedPendingApp}
                                                value={values.businessDescription}
                                                onChange={(e) =>
                                                    updateField("businessDescription", e.target.value)
                                                }
                                                aria-invalid={!!errors.businessDescription}
                                                className={cn(
                                                    "flex min-h-24 w-full resize-y rounded-xl border border-input bg-background/80 px-3 py-2.5 text-sm shadow-xs outline-none transition-all placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50",
                                                    errors.businessDescription && "border-destructive"
                                                )}
                                            />

                                            {errors.businessDescription && (
                                                <p className="text-xs text-destructive">
                                                    {errors.businessDescription}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="nidOrDocument">
                                                NID / Business Document *
                                            </Label>

                                            <Input
                                                id="nidOrDocument"
                                                type="text"
                                                placeholder="Enter your NID number or document reference"
                                                disabled={isBusy || accountCreatedPendingApp}
                                                value={values.nidOrDocument}
                                                onChange={(e) =>
                                                    updateField("nidOrDocument", e.target.value)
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

                                        <div className="flex items-start gap-2 rounded-xl bg-muted/60 p-3">
                                            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                                            <p className="text-[11px] leading-5 text-muted-foreground">
                                                Your seller application will be reviewed by an admin.
                                                You can log in, but selling features remain unavailable
                                                until your application is approved.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}


                            {/* Phone and Address */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        placeholder="+880 1XXX-XXXXXX"
                                        disabled={isBusy}
                                        value={values.phone}
                                        onChange={(e) => updateField("phone", e.target.value)}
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
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        type="text"
                                        autoComplete="street-address"
                                        placeholder="Dhaka, Bangladesh"
                                        disabled={isBusy}
                                        value={values.address}
                                        onChange={(e) => updateField("address", e.target.value)}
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

                            <Button
                                type="submit"
                                disabled={isBusy}
                                className="h-11 w-full rounded-xl font-semibold"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        Create account
                                        <ArrowRight className="ml-2 size-4" />
                                    </>
                                )}
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                disabled={isBusy}
                                onClick={handleGoogleSignUp}
                                className="h-11 w-full rounded-xl font-medium"
                            >
                                {isGoogleLoading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Connecting to Google...
                                    </>
                                ) : (
                                    "Continue with Google"
                                )}
                            </Button>

                            <p className="pt-2 text-center text-xs text-muted-foreground">
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="font-semibold text-primary hover:underline"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </form>
                    </section>
                </div>
            </motion.div>
        </MotionConfig>
    );
}   