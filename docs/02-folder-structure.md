# Bechedaw Client - Folder Structure

## Purpose

Complete folder structure for the Next.js 15 client repository with explanations.

---

## Complete Folder Tree

```
bechedaw-client/
├── .github/
│   └── workflows/              # CI/CD pipelines (planned)
├── public/
│   ├── logo.svg
│   ├── favicon.ico
│   └── images/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (site)/             # Public layout with Navbar + Footer
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                    # Home
│   │   │   ├── listings/
│   │   │   │   ├── page.tsx                # Browse listings
│   │   │   │   └── [id]/page.tsx           # Listing details
│   │   │   ├── categories/
│   │   │   │   ├── page.tsx                # All categories
│   │   │   │   └── [id]/page.tsx           # Category listings
│   │   │   ├── about/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── terms/page.tsx
│   │   │   ├── become-seller/page.tsx      # Info page
│   │   │   ├── checkout/
│   │   │   │   └── [listingId]/page.tsx    # Shipping + payment
│   │   │   ├── payment/
│   │   │   │   ├── success/page.tsx
│   │   │   │   ├── fail/page.tsx
│   │   │   │   └── cancel/page.tsx
│   │   │   └── unauthorized/page.tsx
│   │   ├── (auth)/             # Auth layout (no navbar/footer)
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── dashboard/
│   │   │   ├── layout.tsx                # Server session check + role redirect
│   │   │   ├── page.tsx                  # Redirect to role dashboard
│   │   │   ├── user/                     # Buyer dashboard
│   │   │   │   ├── layout.tsx            # Sidebar + header
│   │   │   │   ├── page.tsx              # Overview
│   │   │   │   ├── orders/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── wishlist/page.tsx
│   │   │   │   ├── reviews/page.tsx
│   │   │   │   ├── payments/page.tsx
│   │   │   │   ├── become-seller/page.tsx
│   │   │   │   └── profile/page.tsx
│   │   │   ├── seller/                   # Approved seller dashboard
│   │   │   │   ├── layout.tsx            # Sidebar + header; status banner
│   │   │   │   ├── page.tsx              # Overview
│   │   │   │   ├── listings/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── create/page.tsx
│   │   │   │   │   └── [id]/edit/page.tsx
│   │   │   │   ├── sales/page.tsx
│   │   │   │   ├── purchases/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── wishlist/page.tsx
│   │   │   │   ├── payments/page.tsx
│   │   │   │   └── profile/page.tsx
│   │   │   └── admin/                    # Admin dashboard
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       ├── users/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       ├── sellers/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       ├── listings/page.tsx
│   │   │       ├── categories/page.tsx
│   │   │       ├── orders/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       ├── transactions/page.tsx
│   │   │       ├── reviews/page.tsx
│   │   │       └── analytics/page.tsx
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/                           # ShadCN primitives (generated)
│   │   ├── site/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Logo.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── MobileMenu.tsx
│   │   │   └── UserMenu.tsx
│   │   ├── home/
│   │   │   ├── Hero.tsx
│   │   │   ├── FeaturedListings.tsx
│   │   │   ├── HowItWorks.tsx
│   │   │   ├── PopularCategories.tsx
│   │   │   ├── WhyChoose.tsx
│   │   │   ├── Testimonials.tsx
│   │   │   └── CTA.tsx
│   │   ├── listing/
│   │   │   ├── ListingCard.tsx
│   │   │   ├── ListingCardSkeleton.tsx
│   │   │   ├── ListingGrid.tsx
│   │   │   ├── ListingFilters.tsx
│   │   │   ├── SortSelect.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── ImageGallery.tsx
│   │   │   └── ConditionBadge.tsx
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   ├── checkout/
│   │   │   ├── ShippingForm.tsx
│   │   │   └── PaymentButton.tsx
│   │   ├── dashboard/
│   │   │   ├── DashboardShell.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── NotificationBell.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── Charts.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── OrderList.tsx
│   │   │   ├── OrderTimeline.tsx
│   │   │   ├── ReviewForm.tsx
│   │   │   ├── ListingForm.tsx
│   │   │   ├── ProfileForm.tsx
│   │   │   └── SellerApplicationForm.tsx
│   │   ├── ai-assistant/                 # AI Shopping Assistant (Challenge 1)
│   │   │   ├── ChatWidget.tsx
│   │   │   ├── ChatMessages.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── LoadingIndicator.tsx
│   │   └── shared/
│   │       ├── EmptyState.tsx
│   │       ├── ErrorState.tsx
│   │       ├── ConfirmDialog.tsx
│   │       ├── StatusBadge.tsx
│   │       ├── Toast.tsx
│   │       └── Skeleton.tsx
│   │
│   ├── lib/
│   │   ├── api.ts                        # API client (JWT transport)
│   │   ├── auth-client.ts                # BetterAuth client config
│   │   ├── session.ts                    # Server-side session helpers
│   │   ├── validations.ts                # Zod schemas
│   │   ├── constants.ts                  # App constants
│   │   └── utils.ts                      # cn(), formatCurrency, etc.
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useListings.ts
│   │   ├── useCategories.ts
│   │   └── useDashboard.ts
│   │
│   ├── types/
│   │   ├── index.ts                      # Shared interfaces
│   │   ├── api.ts                        # API request/response types
│   │   └── models.ts                     # Domain models
│   │
│   └── styles/
│       └── globals.css                   # Tailwind + custom
│
├── tests/
│   ├── unit/
│   │   ├── components/
│   │   └── lib/
│   └── e2e/
│       ├── auth-flow.spec.ts
│       ├── checkout-flow.spec.ts
│       ├── dashboard-access.spec.ts
│       ├── listing-search.spec.ts
│       └── ai-assistant.spec.ts
│
├── .env.example
├── .env.local
├── .gitignore
├── AGENTS.md
├── README.md
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── components.json                       # ShadCN config
├── next.config.ts                        # Rewrites /api/* → Express server
└── eslint.config.js
```

---

## Directory Explanations

### `src/app/` - Next.js App Router

**Route Groups:**
| Group | Purpose | Layout |
|-------|---------|--------|
| `(site)` | Public pages | Navbar + Footer |
| `(auth)` | Auth pages | Minimal (no nav) |
| `dashboard` | Protected | Server session check |

**Special Files:**
| File | Purpose |
|------|---------|
| `layout.tsx` | Root layout, providers |
| `globals.css` | Tailwind imports + globals |
| `loading.tsx` | Route loading UI |
| `error.tsx` | Route error UI |
| `global-error.tsx` | Root error boundary |
| `not-found.tsx` | 404 page |

### `src/components/` - React Components

| Directory | Purpose | Examples |
|-----------|---------|----------|
| `ui/` | ShadCN primitives | Button, Input, Dialog, Table |
| `site/` | Site-wide layout | Navbar, Footer, SearchBar |
| `home/` | Homepage sections | Hero, FeaturedListings, CTA |
| `listing/` | Listing display | ListingCard, Grid, Filters |
| `auth/` | Auth forms | LoginForm, RegisterForm |
| `checkout/` | Checkout flow | ShippingForm, PaymentButton |
| `dashboard/` | Dashboard UI | Shell, Sidebar, DataTable |
| `ai-assistant/` | AI Chat (Challenge 1) | ChatWidget, Messages |
| `shared/` | Reusable primitives | Toast, EmptyState, Skeleton |

### `src/lib/` - Utilities & Clients

| File | Purpose |
|------|---------|
| `api.ts` | API client with JWT auth |
| `auth-client.ts` | BetterAuth client |
| `session.ts` | Server-side session helpers |
| `validations.ts` | Zod schemas |
| `constants.ts` | Roles, statuses, config |
| `utils.ts` | Helpers (cn, formatting) |

### `src/hooks/` - Custom React Hooks

| Hook | Purpose |
|------|---------|
| `useAuth` | Auth state, permissions |
| `useListings` | Listings data fetching |
| `useCategories` | Categories data |
| `useDashboard` | Dashboard-specific logic |

### `src/types/` - TypeScript Types

| File | Purpose |
|------|---------|
| `index.ts` | Shared interfaces |
| `api.ts` | API request/response types |
| `models.ts` | Domain models (Listing, Order, User) |

---

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Files | kebab-case | `listing-card.tsx` |
| Components | PascalCase | `ListingCard.tsx` |
| Hooks | camelCase + use | `useListings.ts` |
| Types | PascalCase | `Listing`, `CreateListingRequest` |
| Constants | UPPER_SNAKE_CASE | `ROLES`, `LISTING_STATUSES` |
| Env Vars | UPPER_SNAKE_CASE | `NEXT_PUBLIC_API_URL` |

---

## Import Path Aliases

```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@components/*": ["src/components/*"],
      "@lib/*": ["src/lib/*"],
      "@hooks/*": ["src/hooks/*"],
      "@types/*": ["src/types/*"]
    }
  }
}
```

**Usage:**
```typescript
import { apiFetch } from '@/lib/api';
import { ListingCard } from '@/components/listing/ListingCard';
import { useListings } from '@/hooks/useListings';
```

---

## Component Responsibility Matrix

| Component | Type | Data Source | Interactivity |
|-----------|------|-------------|---------------|
| Page components | Server | Direct API | None |
| Layout components | Server | Session | Minimal |
| Display (Card, Grid) | Server | Props | None |
| Forms | Client | Props/State | High |
| Modals/Dropdowns | Client | State | High |
| Charts | Client | Props | Medium |
| AI Chat | Client | API + State | High |

---

## Related Documents

- [Frontend Architecture](01-frontend-architecture.md)
- [Routes & Navigation](03-routes-navigation.md)
- [Components](04-components.md)
- [Design System](05-design-system.md)