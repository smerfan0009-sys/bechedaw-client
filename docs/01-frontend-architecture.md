# Bechedaw Client - Frontend Architecture

## Purpose

Documents the Next.js 15 App Router architecture, route groups, server/client component strategy, and data fetching patterns.

---

## Next.js App Router Architecture

### Route Groups

```
src/app/
├── layout.tsx                 # Root layout (providers, fonts)
├── globals.css                # Tailwind + custom styles
├── loading.tsx                # Global loading UI
├── error.tsx                  # Global error UI
├── global-error.tsx           # Root error boundary
├── not-found.tsx              # 404 page
│
├── (site)/                    # Public marketing + marketplace
│   ├── layout.tsx             # Navbar + Footer wrapper
│   ├── page.tsx               # Homepage
│   ├── listings/
│   │   ├── page.tsx           # Browse listings
│   │   └── [id]/page.tsx      # Listing details
│   ├── categories/
│   │   ├── page.tsx           # All categories
│   │   └── [id]/page.tsx      # Category listings
│   ├── about/page.tsx
│   ├── contact/page.tsx
│   ├── terms/page.tsx
│   ├── become-seller/page.tsx # Info page
│   ├── checkout/[listingId]/page.tsx
│   ├── payment/
│   │   ├── success/page.tsx
│   │   ├── fail/page.tsx
│   │   └── cancel/page.tsx
│   └── unauthorized/page.tsx
│
├── (auth)/                    # Authentication pages
│   ├── layout.tsx             # Minimal layout (no navbar)
│   ├── login/page.tsx
│   └── register/page.tsx
│
└── dashboard/                 # Protected dashboards
    ├── layout.tsx             # Server session check + role redirect
    ├── page.tsx               # Redirect to role dashboard
    ├── user/                  # Buyer + pending/rejected sellers
    ├── seller/                # Approved sellers
    └── admin/                 # Admins
```

### Route Group Purpose

| Group | Layout | Purpose |
|-------|--------|---------|
| `(site)` | Navbar + Footer | Public pages, SEO-critical |
| `(auth)` | Minimal | Login/Register, no distractions |
| `dashboard` | Server check | Protected, role-based |

---

## Server vs Client Components

### Default: Server Components

All components are Server Components by default for:
- SEO
- Performance (less JS bundle)
- Direct database access (via API)
- Security (no client exposure)

### Client Components (Explicit `'use client'`)

```typescript
// Use client component when needed:
'use client';

export function InteractiveComponent() {
  const [state, setState] = useState();
  // useEffect, event handlers, browser APIs
}
```

### When to use Client Components:
- Interactivity (forms, modals, dropdowns)
- Browser APIs (localStorage, geolocation)
- React hooks (useState, useEffect, useContext)
- Third-party libraries requiring browser

### Component Classification

| Component | Type | Reason |
|-----------|------|--------|
| Page components | Server | SEO, data fetching |
| Layout components | Server | Composition, metadata |
| Data display (cards, tables) | Server | No interactivity |
| Forms | Client | Input handling, validation |
| Modals, Dropdowns | Client | State, animations |
| Charts | Client | Canvas/WebGL, interaction |
| AI Chat Widget | Client | Real-time messaging |
| Navbar (mobile menu) | Client | Hamburger toggle |
| UserMenu (dropdown) | Client | Click outside, keyboard nav |

---

## Data Fetching Patterns

### Server Components (Direct API Calls)

```typescript
// src/app/(site)/listings/page.tsx
async function getListings(searchParams: SearchParams) {
  const params = new URLSearchParams();
  if (searchParams.q) params.set('q', searchParams.q);
  if (searchParams.categoryId) params.set('categoryId', searchParams.categoryId);
  // ...
  
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/listings?${params}`, {
    next: { revalidate: 60 }, // ISR: revalidate every 60s
  });
  return res.json();
}

export default async function ListingsPage({ searchParams }: PageProps) {
  const data = await getListings(searchParams);
  return <ListingGrid listings={data.data} />;
}
```

### Client Components (SWR/React Query)

```typescript
// src/hooks/useListings.ts
import useSWR from 'swr';
import { apiFetch } from '@/lib/api';

export function useListings(params: ListingParams) {
  const query = new URLSearchParams(params as any).toString();
  return useSWR(`/listings?${query}`, (url) => apiFetch(url), {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });
}
```

### Server-Side Session (Dashboard Layouts)

```typescript
// src/app/dashboard/layout.tsx
import { getServerSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  
  if (!session?.user) {
    redirect("/login");
  }
  
  const { role, sellerStatus } = session.user;
  
  // Role-based redirect
  if (role === 'admin') {
    // Allow admin dashboard
  } else if (role === 'seller') {
    if (sellerStatus !== 'approved') {
      redirect('/dashboard/user'); // Pending/rejected → user dashboard
    }
  }
  
  return (
    <DashboardShell>
      {children}
    </DashboardShell>
  );
}
```

---

## Authentication Integration

### BetterAuth Client Setup

```typescript
// src/lib/auth-client.ts
import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SERVER_URL, // e.g., http://localhost:4000
  fetchOptions: {
    credentials: "include", // Send cookies with requests
  },
});

// Helper functions
export async function getSession() {
  const { data, error } = await authClient.getSession();
  return { session: data, error };
}

export async function signIn(email: string, password: string) {
  return authClient.signIn.email({ email, password });
}

export async function signUp(data: { name: string; email: string; password: string; role: "buy" | "sell" }) {
  return authClient.signUp.email({ 
    ...data, 
    // BetterAuth expects 'role' as custom field
    // We'll handle mapping in server hook
  });
}

export async function signOut() {
  return authClient.signOut();
}

export async function signInSocial(provider: "google") {
  return authClient.signIn.social({ provider });
}
```

### Server-Side Session Access (Next.js Layouts)

```typescript
// src/lib/session.ts
import { authClient } from "./auth-client";
import { cookies } from "next/headers";

// For Server Components (dashboard layouts)
export async function getServerSession() {
  const cookieStore = await cookies();
  // BetterAuth client can read session from cookies
  const { data } = await authClient.getSession({
    fetchOptions: {
      headers: {
        cookie: cookieStore.toString(),
      },
    },
  });
  return data;
}

// For API routes / Server Actions
export async function getUserFromSession() {
  const session = await getServerSession();
  if (!session?.user) return null;
  return session.user;
}
```

---

## JWT Token Transport to Express

### How It Works

1. **BetterAuth sets session cookie** (`better-auth.session_token`) on login
2. **Next.js client reads session** via `authClient.getSession()` 
3. **Session object contains `accessToken`** (JWT from BetterAuth JWT plugin)
3. **Client attaches JWT to API calls** as `Authorization: Bearer <token>`

### Client API Client

```typescript
// src/lib/api.ts
import { authClient } from "./auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL; // e.g., http://localhost:4000/api

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data: session } = await authClient.getSession();
  if (!session?.accessToken) {
    return {};
  }
  return { 
    Authorization: `Bearer ${session.accessToken}`,
    "Content-Type": "application/json",
  };
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
    credentials: "include", // Also send cookie for BetterAuth session validation
  });
  
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }
  return res.json();
}
```

---

## State Management

### Server State (SWR/React Query)
- Listings, categories, orders, reviews
- Cached, deduped, background revalidation
- Optimistic updates for mutations

### Client State (React Context + useState)
- UI state (modals, sidebars, dropdowns)
- Form state (React Hook Form)
- Theme, locale preferences

### Authentication State
- BetterAuth client provides `useSession()` hook
- Server-side: `getServerSession()` in layouts
- Synced via session cookie

---

## API Communication

### Next.js Rewrites

```typescript
// next.config.ts
module.exports = {
  async rewrites() {
    return [{
      source: '/api/:path*',
      destination: `${process.env.NEXT_PUBLIC_SERVER_URL}/api/:path*`,
    }];
  },
};
```

### Request Flow

```
1. Browser → Next.js (App Router)
2. Server Component → fetch() to /api/*
3. Next.js rewrites → Express server
4. Express processes → JSON response
5. Next.js → Server Component → HTML
6. Browser receives HTML
```

### Client-Side API Calls

```typescript
// In Client Components
const { data, mutate } = useSWR('/listings', fetcher);

// Mutations
await apiFetch('/orders', { method: 'POST', body: JSON.stringify(data) });
mutate('/orders'); // Invalidate cache
```

---

## Performance Optimization

### Image Optimization

```typescript
// next.config.ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'ibb.co' },      // ImgBB
    { protocol: 'https', hostname: '*.imgbb.com' }, // ImgBB CDN
  ],
}
```

```tsx
// Usage
import Image from 'next/image';

<Image
  src={listing.images[0]}
  alt={listing.title}
  width={400}
  height={300}
  className="object-cover rounded-lg"
  placeholder="blur"
  blurDataURL="data:image/..."
/>
```

### Code Splitting

- Automatic via App Router (route segments)
- Dynamic imports for heavy components:
```tsx
const Chart = dynamic(() => import('@/components/dashboard/Charts'), {
  loading: () => <ChartSkeleton />,
  ssr: false, // Charts often need browser
});
```

### Font Optimization

```typescript
// src/app/layout.tsx
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export default function RootLayout({ children }) {
  return (
    <html className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
```

---

## Responsive Design

### Breakpoints (Tailwind Default)

| Breakpoint | Size | Target |
|------------|------|--------|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large screens |

### Dashboard Responsive Strategy

| Component | Mobile | Tablet | Desktop |
|-----------|--------|--------|---------|
| Sidebar | Drawer (hamburger) | Collapsible | Fixed |
| Tables | Horizontal scroll | Condensed | Full |
| Charts | Stacked | 2-col | 3-4 col |
| Forms | Full width | 2-col | 3-col |

---

## Error Handling

### Error Boundaries

```tsx
// src/app/global-error.tsx
'use client';

export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body>
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <button onClick={reset} className="mt-4 btn-primary">
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
```

### Loading States

```tsx
// src/app/(site)/listings/loading.tsx
export default function ListingsLoading() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[...Array(8)].map((_, i) => <ListingCardSkeleton key={i} />)}
    </div>
  );
}
```

---

## Accessibility

### Requirements
- Semantic HTML
- ARIA labels for interactive elements
- Keyboard navigation
- Focus management
- Color contrast (WCAG AA)
- Alt text for images

### Implementation

```tsx
// Modal with focus trap
<Dialog>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogTitle>Title</DialogTitle>
    <DialogDescription>Description</DialogDescription>
    <form>...</form>
  </DialogContent>
</Dialog>
```

---

## Related Documents

- [Folder Structure](02-folder-structure.md)
- [Routes & Navigation](03-routes-navigation.md)
- [Components](04-components.md)
- [Design System](05-design-system.md)
- [Auth & API Integration](06-auth-session-api-integration.md)