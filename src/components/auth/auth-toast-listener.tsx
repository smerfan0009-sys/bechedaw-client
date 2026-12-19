
"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { toast } from "@/lib/toast";

export function AuthToastListener() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const authStatus = searchParams.get("auth");
        const role = searchParams.get("role");
        const error = searchParams.get("error");

        // Email login success
        if (authStatus === "login_success") {
            toast.success(
                "Welcome back to Bechedaw!",
                "You have successfully signed in.",
                "login-success"
            );

            router.replace(pathname, { scroll: false });
            return;
        }

        // Google login success
        if (authStatus === "google_success") {
            const message =
                role === "seller"
                    ? "Welcome to Bechedaw! Signed in with Google as a seller."
                    : "Welcome to Bechedaw! Signed in with Google.";

            toast.success(message, undefined, "google-auth-success");

            const newParams = new URLSearchParams(searchParams.toString());
            newParams.delete("auth");
            newParams.delete("role");

            const cleanUrl = newParams.toString()
                ? `${pathname}?${newParams.toString()}`
                : pathname;

            router.replace(cleanUrl, { scroll: false });
            return;
        }

        // Google login error
        if (error) {
            toast.error(
                "Google sign-in failed. Please try again.",
                undefined,
                "google-auth-error"
            );

            const newParams = new URLSearchParams(searchParams.toString());
            newParams.delete("error");

            const cleanUrl = newParams.toString()
                ? `${pathname}?${newParams.toString()}`
                : pathname;

            router.replace(cleanUrl, { scroll: false });
        }
    }, [searchParams, router, pathname]);

    return null;
}
