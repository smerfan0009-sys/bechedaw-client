"use client";

import React, { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useHydrated } from "@/lib/use-hydrated";

export default function RoleGuard({
    role,
    children,
}: {
    role: "admin" | "seller" | "user";
    children: ReactNode;
}) {
    const router = useRouter();
    const hydrated = useHydrated();
    const { data: session, isPending } = authClient.useSession();
    const loggedIn = Boolean(session?.user);
    const userRole = session?.user?.role;
    const sellerStatus = session?.user?.sellerStatus;

    // Determine access: role-based check with sellerStatus support
    // - Admin: only admin role
    // - Seller: seller role AND approved status
    // - User: user role, OR approved seller (buyer functionality retention)
    const isAllowed =
        hydrated &&
        !isPending &&
        loggedIn &&
        ((role === "admin" && userRole === "admin") ||
          (role === "seller" &&
            userRole === "seller" &&
            sellerStatus === "approved") ||
          (role === "user" &&
            (userRole === "user" ||
              (userRole === "seller" && sellerStatus === "approved"))));

    // Use effect to redirect unauthenticated/unauthorized users after hydration
    useEffect(() => {
        if (!hydrated || isPending) return;

        if (!loggedIn) {
            router.replace("/login");
        } else {
            const hasAccess =
                (role === "admin" && userRole === "admin") ||
                (role === "seller" && userRole === "seller" && sellerStatus === "approved") ||
                (role === "user" &&
                  (userRole === "user" || (userRole === "seller" && sellerStatus === "approved")));

            if (!hasAccess) router.replace("/login");
        }
    }, [hydrated, isPending, loggedIn, userRole, sellerStatus, role, router]);

    // children must always be rendered (only hidden), otherwise Next.js drops the page segment
    return (
        <>
            {!isAllowed && (
                <p role="status" className="p-8 text-sm text-muted-foreground">
                    Loading...
                </p>
            )}
            <div className={isAllowed ? "contents" : "hidden"}>
                {children}
            </div>
        </>
    );
}