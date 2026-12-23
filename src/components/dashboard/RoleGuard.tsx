"use client";

import { useEffect, type ReactNode } from "react";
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
    const allowed = hydrated && !isPending && userRole === role;

    useEffect(() => {
        if (!hydrated || isPending) return;
        if (!loggedIn) router.replace("/login");
        else if (userRole !== role) router.replace("/unauthorized");
    }, [hydrated, isPending, loggedIn, userRole, role, router]);

    // children must always be rendered (only hidden), otherwise Next.js drops the page segment
    return (
        <>
            {!allowed && (
                <p role="status" className="p-8 text-sm text-muted-foreground">
                    Loading...
                </p>
            )}
            <div className={allowed ? "contents" : "hidden"}>{children}</div>
        </>
    );
}