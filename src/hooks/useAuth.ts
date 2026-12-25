"use client";

import { useMemo } from "react";
import { authClient } from "@/lib/auth-client";

export function useAuth() {
  const { data: session, isPending, error } = authClient.useSession();

  const user = session?.user ?? null;

  const isAuthenticated = !!user;
  const isAuthReady = !isPending;

  const permissions = useMemo(() => {
    const authenticated = !!user;
    const role = user?.role ?? undefined;
    const sellerStatus = user?.sellerStatus ?? undefined;

    return {
      canAccessUserDashboard:
        authenticated && ["user", "seller"].includes(role || ""),

      canAccessSellerDashboard:
        authenticated && role === "seller" && sellerStatus === "approved",

      canAccessAdminDashboard: authenticated && role === "admin",

      isPendingSeller:
        authenticated && role === "seller" && sellerStatus === "pending",

      isRejectedSeller:
        authenticated && role === "seller" && sellerStatus === "rejected",

      isSuspendedSeller:
        authenticated && role === "seller" && sellerStatus === "suspended",

      isBanned: authenticated && user?.isBanned === true,
    };
  }, [user]);

  return {
    session,
    user,
    isAuthenticated,
    isPending,
    isAuthReady,
    error,
    ...permissions,
  };
}
