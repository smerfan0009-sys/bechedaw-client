
"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
    type FormEvent,
} from "react";
import { motion } from "motion/react";
import { apiRequest } from "@/lib/api";
import { toast } from "@/lib/toast";
import {
    ImageIcon,
    Loader2,
    Link2,
    Mail,
    MapPin,
    Phone,
    Save,
    Upload,
    UserRound,
    X,
} from "lucide-react";
import Image from "next/image";

interface Profile {
    _id: string;
    name: string;
    email: string;
    image?: string;
    phone?: string;
    address?: string;
    role: string;
    createdAt: string;
}

interface ProfileForm {
    name: string;
    phone: string;
    address: string;
    image: string;
}

interface UploadResponse {
    url: string;
    displayUrl?: string;
}

const initialForm: ProfileForm = {
    name: "",
    phone: "",
    address: "",
    image: "",
};

const inputClass =
    "h-11 w-full rounded-xl border border-input bg-background/80 px-3 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50";

function isValidImageUrl(value: string): boolean {
    if (!value.trim()) return true;

    try {
        const url = new URL(value.trim());

        return (
            (url.protocol === "https:" || url.protocol === "http:") &&
            Boolean(url.hostname)
        );
    } catch {
        return false;
    }
}

function canPreviewImage(src: string): boolean {
    return src.startsWith("blob:") || isValidImageUrl(src);
}

export default function ProfilePage() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const objectUrlRef = useRef<string | null>(null);
    const uploadIdRef = useRef(0);
    const mountedRef = useRef(false);

    const [profile, setProfile] = useState<Profile | null>(null);
    const [form, setForm] = useState<ProfileForm>(initialForm);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

    const [imageMode, setImageMode] = useState<"url" | "upload">("url");
    const [isDragging, setIsDragging] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [imageLoadError, setImageLoadError] = useState(false);

    const isBusy = isSaving || isUploadingAvatar;

    // Revoke temporary object URLs.
    const revokeObjectUrl = useCallback(() => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
    }, []);

    // Component lifecycle.
    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
            uploadIdRef.current += 1;

            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
                objectUrlRef.current = null;
            }
        };
    }, []);

    // Load profile.
    useEffect(() => {
        let active = true;

        async function loadProfile() {
            try {
                const result = await apiRequest<{ user: Profile }>("/me");

                if (!active) return;

                setProfile(result.user);

                const image = result.user.image || "";

                setForm({
                    name: result.user.name || "",
                    phone: result.user.phone || "",
                    address: result.user.address || "",
                    image,
                });

                setAvatarPreview(image || null);
            } catch (error) {
                if (!active) return;

                toast.fromApiError(error, {
                    fallback: "Failed to load your profile.",
                });
            } finally {
                if (active) setIsLoading(false);
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    // Update form fields.
    function updateField<K extends keyof ProfileForm>(
        field: K,
        value: ProfileForm[K],
    ) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    // Switch image source.
    function switchImageMode(mode: "url" | "upload") {
        setImageMode(mode);
        setIsDragging(false);
        setImageLoadError(false);
    }

    // Clear selected image.
    function clearAvatar() {
        uploadIdRef.current += 1;
        revokeObjectUrl();

        setIsUploadingAvatar(false);
        setAvatarPreview(null);
        setImageLoadError(false);
        updateField("image", "");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    // Upload avatar.
    async function processAvatarFile(file?: File) {
        if (!file || isBusy) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPEG, PNG, or WebP images are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be 5MB or smaller.");
            return;
        }

        const uploadId = ++uploadIdRef.current;
        const previousImage = form.image;

        revokeObjectUrl();

        const localUrl = URL.createObjectURL(file);
        objectUrlRef.current = localUrl;

        setAvatarPreview(localUrl);
        setImageLoadError(false);
        setIsUploadingAvatar(true);

        try {
            const formData = new FormData();
            formData.append("image", file);

            const result = await apiRequest<UploadResponse>(
                "/upload/profile-avatar",
                {
                    method: "POST",
                    body: formData,
                },
            );

            if (
                !mountedRef.current ||
                uploadId !== uploadIdRef.current
            ) {
                return;
            }

            const uploadedUrl = result.url?.trim();

            if (
                !uploadedUrl ||
                uploadedUrl.length > 2048 ||
                !isValidImageUrl(uploadedUrl)
            ) {
                throw new Error(
                    "The server did not return a valid image URL.",
                );
            }

            revokeObjectUrl();

            setAvatarPreview(uploadedUrl);
            updateField("image", uploadedUrl);

            toast.success(
                "Avatar uploaded successfully. Save changes to update your profile.",
            );
        } catch (error) {
            if (
                !mountedRef.current ||
                uploadId !== uploadIdRef.current
            ) {
                return;
            }

            revokeObjectUrl();

            setAvatarPreview(previousImage || null);
            setImageLoadError(false);

            toast.fromApiError(error, {
                fallback: "Failed to upload profile image.",
            });
        } finally {
            if (
                mountedRef.current &&
                uploadId === uploadIdRef.current
            ) {
                setIsUploadingAvatar(false);
            }
        }
    }

    // File input handler.
    function handleAvatarFileChange(
        event: ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];

        event.target.value = "";

        processAvatarFile(file);
    }

    // Drag and drop handler.
    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        setIsDragging(false);

        if (isBusy) return;

        processAvatarFile(event.dataTransfer.files?.[0]);
    }

    // Save profile.
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isBusy) return;

        const name = form.name.trim();
        const phone = form.phone.trim();
        const address = form.address.trim();
        const image = form.image.trim();

        if (name.length < 2 || name.length > 60) {
            toast.error("Name must be between 2 and 60 characters.");
            return;
        }

        if (phone.length > 20) {
            toast.error("Phone number cannot exceed 20 characters.");
            return;
        }

        if (address.length > 200) {
            toast.error("Address cannot exceed 200 characters.");
            return;
        }

        if (image.length > 2048 || !isValidImageUrl(image)) {
            toast.error("Please provide a valid image URL.");
            return;
        }

        setIsSaving(true);

        try {
            const payload: ProfileForm = {
                name,
                phone,
                address,
                image,
            };

            const result = await apiRequest<{ user: Profile }>(
                "/me",
                {
                    method: "PATCH",
                    body: JSON.stringify(payload),
                },
            );

            if (!mountedRef.current) return;

            revokeObjectUrl();

            setProfile(result.user);

            setForm({
                name: result.user.name || "",
                phone: result.user.phone || "",
                address: result.user.address || "",
                image: result.user.image || "",
            });

            setAvatarPreview(result.user.image || null);
            setImageLoadError(false);

            toast.success(
                "Your profile has been updated successfully.",
            );
        } catch (error) {
            if (!mountedRef.current) return;

            toast.fromApiError(error, {
                fallback: "Failed to update your profile.",
            });
        } finally {
            if (mountedRef.current) {
                setIsSaving(false);
            }
        }
    }

    // Reset changes.
    function handleReset() {
        if (!profile || isBusy) return;

        uploadIdRef.current += 1;
        revokeObjectUrl();

        const restoredImage = profile.image || "";

        setForm({
            name: profile.name || "",
            phone: profile.phone || "",
            address: profile.address || "",
            image: restoredImage,
        });

        setAvatarPreview(restoredImage || null);
        setImageLoadError(false);
        setIsDragging(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        toast.success("Profile changes have been reset.");
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Loader2 className="size-7 animate-spin text-primary" />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive">
                Unable to load your profile. Please refresh the page.
            </div>
        );
    }

    return (
        <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mx-auto w-full max-w-5xl space-y-6"
        >
            {/* Page Header */}
            <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight">
                    My Profile
                </h1>

                <p className="text-sm text-muted-foreground">
                    Manage your personal information and account details.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Profile Picture */}
                <div className="rounded-2xl border bg-card p-5 sm:p-7">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold">
                            Profile Picture
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Choose an image URL or upload a new profile picture.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
                        {/* Avatar Preview */}
                        <div className="flex items-center gap-4 sm:block">
                            <div className="relative size-24 shrink-0 overflow-hidden rounded-full border bg-muted">
                                {avatarPreview && !imageLoadError && canPreviewImage(avatarPreview) ? (
                                    <Image
                                        key={avatarPreview}
                                        src={avatarPreview}
                                        alt="Avatar preview"
                                        fill
                                        unoptimized
                                        className="object-cover"
                                        onError={() => setImageLoadError(true)}
                                    />
                                ) : (
                                    <Upload className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                                )}

                                {isUploadingAvatar && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-background/75 backdrop-blur-[1px]">
                                        <Loader2 className="size-6 animate-spin text-primary" />
                                    </div>
                                )}
                            </div>

                            <div className="min-w-0 sm:hidden">
                                <p className="text-sm font-semibold">
                                    Profile Preview
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Your account avatar
                                </p>
                            </div>
                        </div>

                        {/* Image Controls */}
                        <div className="min-w-0 space-y-3">
                            {/* Mode Toggle */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="text-sm font-medium">
                                    Image source
                                </span>

                                <div
                                    role="tablist"
                                    aria-label="Profile image mode"
                                    className="relative grid w-[144px] grid-cols-2 rounded-lg border border-border/70 bg-muted/60 p-0.5 text-[11px]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-background shadow-xs ring-1 ring-border/50 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${imageMode === "upload"
                                            ? "translate-x-full"
                                            : "translate-x-0"
                                            }`}
                                    />

                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={imageMode === "url"}
                                        disabled={isBusy}
                                        onClick={() => switchImageMode("url")}
                                        className={`relative z-10 inline-flex items-center justify-center gap-1 rounded-md py-1.5 font-medium transition-colors ${imageMode === "url"
                                            ? "text-foreground"
                                            : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <Link2 className="size-3" />
                                        URL
                                    </button>

                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={imageMode === "upload"}
                                        disabled={isBusy}
                                        onClick={() => switchImageMode("upload")}
                                        className={`relative z-10 inline-flex items-center justify-center gap-1 rounded-md py-1.5 font-medium transition-colors ${imageMode === "upload"
                                            ? "text-foreground"
                                            : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        <Upload className="size-3" />
                                        Upload
                                    </button>
                                </div>
                            </div>

                            {/* URL Mode */}
                            <div
                                className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${imageMode === "url"
                                    ? "grid-rows-[1fr] opacity-100"
                                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                                    }`}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    <div className="flex items-center gap-2">
                                        <div className="relative min-w-0 flex-1">
                                            <input
                                                id="profileImage"
                                                type="url"
                                                maxLength={2048}
                                                placeholder="https://example.com/avatar.jpg"
                                                disabled={isBusy}
                                                value={form.image}
                                                onChange={(event) => {
                                                    const nextUrl = event.target.value;

                                                    updateField("image", nextUrl);
                                                    setAvatarPreview(
                                                        nextUrl.trim() || null,
                                                    );
                                                    setImageLoadError(false);
                                                }}
                                                className={`${inputClass} pr-10`}
                                            />

                                            <ImageIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        </div>

                                        {form.image && (
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={clearAvatar}
                                                aria-label="Clear image URL"
                                                className="shrink-0 rounded-md p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                            >
                                                <X className="size-4" />
                                            </button>
                                        )}
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Paste a publicly accessible HTTP or HTTPS image URL.
                                    </p>
                                </div>
                            </div>

                            {/* Upload Mode */}
                            <div
                                className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${imageMode === "upload"
                                    ? "grid-rows-[1fr] opacity-100"
                                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                                    }`}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    <div
                                        onDragOver={(event) => {
                                            event.preventDefault();

                                            if (!isBusy) {
                                                setIsDragging(true);
                                            }
                                        }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={handleDrop}
                                        className={`group flex items-center gap-3 rounded-xl border border-dashed px-3 py-3 transition-all duration-200 ${isDragging
                                            ? "scale-[0.99] border-primary bg-primary/10 ring-2 ring-primary/20"
                                            : "border-border/80 bg-muted/25 hover:border-primary/50 hover:bg-muted/40"
                                            } ${isBusy ? "opacity-70" : ""}`}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            id="profileImageFile"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            disabled={isBusy}
                                            onChange={handleAvatarFileChange}
                                            className="sr-only"
                                        />

                                        <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-background">
                                            {avatarPreview && !imageLoadError && canPreviewImage(avatarPreview) ? (
                                                <Image
                                                    key={avatarPreview}
                                                    src={avatarPreview}
                                                    alt="Avatar preview"
                                                    fill
                                                    unoptimized
                                                    className="object-cover"
                                                    onError={() => setImageLoadError(true)}
                                                />
                                            ) : (
                                                <Upload className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                                            )}

                                            {isUploadingAvatar && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-background/75">
                                                    <Loader2 className="size-4 animate-spin text-primary" />
                                                </div>
                                            )}
                                        </div>

                                        <label
                                            htmlFor="profileImageFile"
                                            className="min-w-0 flex-1 cursor-pointer"
                                        >
                                            <p className="truncate text-xs font-medium text-foreground">
                                                {isUploadingAvatar
                                                    ? "Uploading avatar..."
                                                    : isDragging
                                                        ? "Drop image here"
                                                        : form.image
                                                            ? "Uploaded — click to replace"
                                                            : "Drop image or browse"}
                                            </p>

                                            <p className="truncate text-[11px] text-muted-foreground">
                                                {form.image ||
                                                    "JPG, PNG, WebP • Max 5MB"}
                                            </p>
                                        </label>

                                        {!isUploadingAvatar &&
                                            (avatarPreview || form.image) && (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={clearAvatar}
                                                    aria-label="Remove avatar"
                                                    className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            )}
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Drag and drop an image or browse your device. Maximum 5MB.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Personal Information */}
                <div className="rounded-2xl border bg-card p-5 sm:p-7">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold">
                            Personal Information
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Update the information associated with your account.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {/* Name */}
                        <div className="space-y-2">
                            <label htmlFor="name" className="text-sm font-medium">
                                Full Name
                            </label>

                            <div className="relative">
                                <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <input
                                    id="name"
                                    required
                                    minLength={2}
                                    maxLength={60}
                                    value={form.name}
                                    onChange={(event) =>
                                        updateField("name", event.target.value)
                                    }
                                    placeholder="Your full name"
                                    className={`${inputClass} pl-10`}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <label htmlFor="email" className="text-sm font-medium">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <input
                                    id="email"
                                    type="email"
                                    value={profile.email}
                                    readOnly
                                    className={`${inputClass} cursor-not-allowed bg-muted/50 pl-10 text-muted-foreground`}
                                />
                            </div>

                            <p className="text-xs text-muted-foreground">
                                Email address cannot be changed here.
                            </p>
                        </div>

                        {/* Phone */}
                        <div className="space-y-2">
                            <label htmlFor="phone" className="text-sm font-medium">
                                Phone Number
                            </label>

                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <input
                                    id="phone"
                                    type="tel"
                                    maxLength={20}
                                    value={form.phone}
                                    onChange={(event) =>
                                        updateField("phone", event.target.value)
                                    }
                                    placeholder="+880 1XXX-XXXXXX"
                                    className={`${inputClass} pl-10`}
                                />
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-2 sm:col-span-2">
                            <label htmlFor="address" className="text-sm font-medium">
                                Address
                            </label>

                            <div className="relative">
                                <MapPin className="absolute left-3 top-3 size-4 text-muted-foreground" />

                                <textarea
                                    id="address"
                                    maxLength={200}
                                    rows={3}
                                    value={form.address}
                                    onChange={(event) =>
                                        updateField("address", event.target.value)
                                    }
                                    placeholder="Enter your full address"
                                    className="w-full resize-none rounded-xl border border-input bg-background px-3 py-3 pl-10 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10"
                                />
                            </div>

                            <p className="text-right text-xs text-muted-foreground">
                                {form.address.length}/200
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={handleReset}
                        className="inline-flex h-11 items-center justify-center rounded-xl border px-5 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Reset Changes
                    </button>

                    <button
                        type="submit"
                        disabled={isBusy}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Saving...
                            </>
                        ) : isUploadingAvatar ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <Save className="size-4" />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            </form>
        </motion.section>
    );
}
