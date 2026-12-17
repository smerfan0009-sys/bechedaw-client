# Bechedaw Client - Auth, Session & API Integration

## Purpose

Documents the authentication integration, session handling, and API client configuration for the Bechedaw.com frontend.

---

## BetterAuth Client Setup

### Configuration

```typescript
// src/lib/auth-client.ts
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SERVER_URL, // e.g., http://localhost:4000
  fetchOptions: {
    credentials: "include", // Critical: sends cookies with requests
  },
});

// Export typed client for convenience
export const auth = authClient;
```

### Available Methods

```typescript
// Session
authClient.getSession()                    // Get current session
authClient.useSession()                    // React hook for session

// Email/Password
authClient.signUp.email({                  // Register
  name: string;
  email: string;
  password: string;
  role: "buy" | "sell";                    // Custom field
  image?: File;                            // Profile image
})

authClient.signIn.email({                  // Login
  email: string;
  password: string;
  rememberMe?: boolean;
})

authClient.signOut()                       // Logout

// Social
authClient.signIn.social({ provider: "google" })

// Password
authClient.forgetPassword({ email: string })
authClient.resetPassword({ password: string, token: string })

// Email verification
authClient.sendVerificationEmail({ email: string })
```

---

## Server-Side Session Handling

### Dashboard Layout Protection

```typescript
// src/app/dashboard/layout.tsx
import { getServerSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  // Runs on EVERY request (navigation + refresh)
  const session = await getServerSession();
  
  if (!session?.user) {
    redirect("/login");
  }
  
  const { role, sellerStatus } = session.user;
  
  // Role-based access control
  const pathname = request.nextUrl.pathname;
  
  if (pathname.startsWith("/dashboard/admin")) {
    if (role !== "admin") redirect("/unauthorized");
  } else if (pathname.startsWith("/dashboard/seller")) {
    if (role !== "seller" || sellerStatus !== "approved") {
      redirect("/dashboard/user"); // Pending/rejected → user dashboard
    }
  } else if (pathname.startsWith("/dashboard/user")) {
    // Buyers, pending sellers, rejected sellers all allowed
    if (!["user", "seller"].includes(role)) redirect("/unauthorized");
  }
  
  return (
    <DashboardShell user={session.user}>
      {children}
    </DashboardShell>
  );
}
```

### Server Session Helper

```typescript
// src/lib/session.ts
import { authClient } from "./auth-client";
import { cookies } from "next/headers";

export async function getServerSession() {
  const cookieStore = await cookies();
  
  // Forward cookies to BetterAuth client
  const { data, error } = await authClient.getSession({
    fetchOptions: {
      headers: {
        cookie: cookieStore.toString(),
      },
    },
  });
  
  if (error) {
    console.error("Session error:", error);
    return null;
  }
  
  return data;
}

export async function getUserFromSession() {
  const session = await getServerSession();
  return session?.user || null;
}
```

---

## Client-Side Session Hook

### useAuth Hook

```typescript
// src/hooks/useAuth.ts
import { useSession } from "@/lib/auth-client";
import { useMemo } from "react";

export function useAuth() {
  const { data: session, isPending, error } = useSession();
  
  const user = session?.user;
  const isAuthenticated = !!user;
  
  const permissions = useMemo(() => ({
    canAccessUserDashboard: isAuthenticated && ["user", "seller"].includes(user?.role || ""),
    canAccessSellerDashboard: isAuthenticated && user?.role === "seller" && user?.sellerStatus === "approved",
    canAccessAdminDashboard: isAuthenticated && user?.role === "admin",
    isPendingSeller: isAuthenticated && user?.role === "seller" && user?.sellerStatus === "pending",
    isRejectedSeller: isAuthenticated && user?.role === "seller" && user?.sellerStatus === "rejected",
    isSuspendedSeller: isAuthenticated && user?.role === "seller" && user?.sellerStatus === "suspended",
    isBanned: isAuthenticated && user?.isBanned === true,
  }), [user]);
  
  return {
    session,
    user,
    isAuthenticated,
    isPending,
    error,
    ...permissions,
  };
}
```

### Usage in Components

```tsx
// Navbar UserMenu
export function UserMenu() {
  const { user, isAuthenticated, canAccessSellerDashboard, canAccessAdminDashboard } = useAuth();
  
  if (!isAuthenticated) return <LoginRegisterButtons />;
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar>
            <AvatarImage src={user?.image || ""} alt={user?.name} />
            <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
            <Badge variant="secondary" className="text-xs capitalize">
              {user?.role}
              {user?.role === "seller" && user?.sellerStatus && ` (${user.sellerStatus})`}
            </Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {canAccessAdminDashboard && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/admin">Admin Dashboard</Link>
          </DropdownMenuItem>
        )}
        
        {canAccessSellerDashboard && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/seller">Seller Dashboard</Link>
          </DropdownMenuItem>
        )}
        
        {!canAccessSellerDashboard && user?.role === "seller" && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/user">Dashboard (Seller Pending)</Link>
          </DropdownMenuItem>
        )}
        
        {canAccessSellerDashboard && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/seller/listings">My Listings</Link>
          </DropdownMenuItem>
        )}
        
        <DropdownMenuItem asChild>
          <Link href="/dashboard/user/orders">My Orders</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/dashboard/user/profile">Profile Settings</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

---

## API Client with JWT Transport

### Core API Client

```typescript
// src/lib/api.ts
import { authClient } from "./auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL; // e.g., http://localhost:4000/api

interface ApiError extends Error {
  status?: number;
  data?: any;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  // Use authClient.token() to get the JWT access token from BetterAuth JWT plugin
  const token = await authClient.token();
  if (!token) {
    return { "Content-Type": "application/json" };
  }
  return { 
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function apiFetch<T>(
  path: string, 
  options: RequestInit = {}
): Promise<T> {
  const headers = await getAuthHeaders();
  
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
    credentials: "include", // Also send cookie for BetterAuth session
  });
  
  // Handle 401 - session expired
  if (res.status === 401) {
    // Trigger session refresh or redirect
    const { data: newSession } = await authClient.getSession();
    if (!newSession) {
      window.location.href = "/login";
      throw new Error("Session expired");
    }
    // Retry once with new token
    const newHeaders = await getAuthHeaders();
    const retryRes = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { ...newHeaders, ...options.headers },
      credentials: "include",
    });
    if (!retryRes.ok) throw await handleError(retryRes);
    return retryRes.json();
  }
  
  if (!res.ok) throw await handleError(res);
  return res.json();
}

async function handleError(res: Response): Promise<ApiError> {
  const data = await res.json().catch(() => ({}));
  const error = new Error(data.message || `HTTP ${res.status}`) as ApiError;
  error.status = res.status;
  error.data = data;
  return error;
}
```

### Typed API Functions

```typescript
// src/lib/api/listings.ts
import { apiFetch } from "./api";
import type { Listing, ListingsResponse, ListingFilters } from "@/types/api";

export const listingsApi = {
  list: (filters?: ListingFilters) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) params.set(key, String(value));
      });
    }
    return apiFetch<ListingsResponse>(`/listings?${params.toString()}`);
  },
  
  featured: () => apiFetch<Listing[]>("/listings/featured"),
  
  get: (id: string) => apiFetch<Listing>(`/listings/${id}`),
  
  create: (data: CreateListingRequest) => 
    apiFetch<Listing>("/listings", { method: "POST", body: JSON.stringify(data) }),
  
  update: (id: string, data: Partial<CreateListingRequest>) =>
    apiFetch<Listing>(`/listings/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  
  delete: (id: string) =>
    apiFetch<void>(`/listings/${id}`, { method: "DELETE" }),
  
  myListings: () => apiFetch<Listing[]>("/listings/mine"),
};

// src/lib/api/orders.ts
export const ordersApi = {
  create: (data: CreateOrderRequest) =>
    apiFetch<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),
  
  myPurchases: () => apiFetch<Order[]>("/orders/mine"),
  mySales: () => apiFetch<Order[]>("/orders/sales"),
  get: (id: string) => apiFetch<Order>(`/orders/${id}`),
  cancel: (id: string) => apiFetch<Order>(`/orders/${id}/cancel`, { method: "PATCH" }),
  ship: (id: string) => apiFetch<Order>(`/orders/${id}/ship`, { method: "PATCH" }),
  deliver: (id: string) => apiFetch<Order>(`/orders/${id}/deliver`, { method: "PATCH" }),
};

// src/lib/api/payments.ts
export const paymentsApi = {
  init: (orderId: string) => 
    apiFetch<{ paymentUrl: string; transactionId: string }>("/payments/init", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    }),
  
  myPayments: () => apiFetch<Payment[]>("/payments/mine"),
  mySales: () => apiFetch<Payment[]>("/payments/sales"),
};

// src/lib/api/ai.ts
export const aiApi = {
  chat: (message: string, context?: any) =>
    apiFetch<AIChatResponse>("/ai-assistant/chat", {
      method: "POST",
      body: JSON.stringify({ message, context }),
    }),
};
```

---

## SWR/React Query Integration

### Hooks for Data Fetching

```typescript
// src/hooks/useListings.ts
import useSWR from "swr";
import { listingsApi } from "@/lib/api/listings";
import type { ListingFilters, ListingsResponse } from "@/types/api";

export function useListings(filters: ListingFilters = {}) {
  const key = `/listings?${new URLSearchParams(filters as any).toString()}`;
  
  return useSWR<ListingsResponse>(
    key,
    () => listingsApi.list(filters),
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
      keepPreviousData: true,
    }
  );
}

export function useFeaturedListings() {
  return useSWR<Listing[]>("/listings/featured", listingsApi.featured, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
}

export function useListing(id: string) {
  return useSWR<Listing>(id ? `/listings/${id}` : null, () => listingsApi.get(id), {
    revalidateOnFocus: false,
  });
}
```

### Mutation Hooks

```typescript
// src/hooks/useMutations.ts
import { useMutation } from "@tanstack/react-query"; // or useSWR mutate
import { ordersApi, paymentsApi } from "@/lib/api";

export function useCreateOrder() {
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: (data) => {
      // Redirect to payment
      router.push(data.paymentUrl);
    },
  });
}

export function useInitiatePayment() {
  return useMutation({
    mutationFn: paymentsApi.init,
    onSuccess: (data) => {
      window.location.href = data.paymentUrl;
    },
  });
}
```

---

## Error Handling

### Toast Notifications

```typescript
// src/lib/toast.ts
import { toast } from "sonner"; // or custom toast

export function showApiError(error: unknown) {
  if (error instanceof Error) {
    toast.error(error.message);
  } else {
    toast.error("An unexpected error occurred");
  }
}

export function showSuccess(message: string) {
  toast.success(message);
}

export function showLoading(message: string) {
  return toast.loading(message);
}
```

### Global Error Boundary

```tsx
// src/app/global-error.tsx
"use client";

export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body>
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">
              Something went wrong
            </h1>
            <p className="text-neutral-600 mb-6">
              {error instanceof Error ? error.message : "An unexpected error occurred"}
            </p>
            <button
              onClick={() => reset()}
              className="btn-primary"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
```

---

## Route Refresh Verification

### Testing Checklist

| Scenario | Expected Behavior |
|----------|-------------------|
| Login → `/dashboard/user/orders` → F5 | Stays on page, shows orders |
| Login → `/dashboard/seller/listings` → F5 | Stays on page, shows listings |
| Login → `/dashboard/admin/users` → F5 | Stays on page, shows users |
| Pending seller → `/dashboard/seller` → F5 | Redirects to `/dashboard/user` with status banner |
| Logout → `/dashboard/user` → F5 | Redirects to `/login` |
| Expired session → any dashboard → F5 | Redirects to `/login` |

### Implementation Details

1. **Server Components** in layout.tsx run on every request
2. **getServerSession()** reads session cookie
3. **Session Cookie** (`better-auth.session_token`) is HttpOnly, SameSite=Lax
3. **BetterAuth Client** auto-refreshes access token via cookie
4. **No client-side redirect** for auth - server handles it

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:4000
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:4000
```

---

## Related Documents

- [Frontend Architecture](01-frontend-architecture.md)
- [Routes & Navigation](03-routes-navigation.md)
- [Components](04-components.md)
- [Testing](07-testing.md)