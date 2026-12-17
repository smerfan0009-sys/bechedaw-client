# Bechedaw Client - Routes & Navigation

## Purpose

Documents all routes, navigation structure, and access control for the Bechedaw.com client application.

---

## Route Map

### Public Routes (No Auth Required)

| Route | Page | Layout | Description |
|-------|------|--------|-------------|
| `/` | Homepage | `(site)` | Hero, Featured, Categories, WhyChoose, Testimonials, CTA |
| `/listings` | Browse Listings | `(site)` | Search, filter, sort, pagination |
| `/listings/[id]` | Listing Details | `(site)` | Full details, images, condition, Buy Now |
| `/categories` | All Categories | `(site)` | Category grid with images |
| `/categories/[id]` | Category Listings | `(site)` | Filtered listings for category |
| `/about` | About Us | `(site)` | Company info |
| `/contact` | Contact | `(site)` | Contact form + info |
| `/terms` | Terms & Conditions | `(site)` | Legal terms |
| `/become-seller` | Become Seller Info | `(site)` | Public info page for visitors |
| `/checkout/[listingId]` | Checkout | `(site)` | Shipping form → payment init |
| `/payment/success` | Payment Success | `(site)` | SSLCommerz success callback |
| `/payment/fail` | Payment Failed | `(site)` | SSLCommerz fail callback |
| `/payment/cancel` | Payment Cancelled | `(site)` | SSLCommerz cancel callback |
| `/unauthorized` | Unauthorized | `(site)` | 403 page |
| `/login` | Login | `(auth)` | Email/password + Google OAuth |
| `/register` | Register | `(auth)` | Role selection: Buy or Sell |

### Protected Routes (Auth Required)

#### User Dashboard (Buyer + Pending/Rejected Sellers)

| Route | Page | Access |
|-------|------|--------|
| `/dashboard/user` | Overview | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/orders` | My Orders | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/orders/[id]` | Order Details | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/wishlist` | Wishlist | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/reviews` | My Reviews | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/payments` | Payment History | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/become-seller` | Seller Application | Buyer, Pending Seller, Rejected Seller |
| `/dashboard/user/profile` | Profile | Buyer, Pending Seller, Rejected Seller |

#### Seller Dashboard (Approved Sellers Only)

| Route | Page | Access |
|-------|------|--------|
| `/dashboard/seller` | Overview | Approved Seller |
| `/dashboard/seller/listings` | My Listings | Approved Seller |
| `/dashboard/seller/listings/create` | Create Listing | Approved Seller |
| `/dashboard/seller/listings/[id]/edit` | Edit Listing | Approved Seller |
| `/dashboard/seller/sales` | My Sales | Approved Seller |
| `/dashboard/seller/purchases` | My Purchases | Approved Seller |
| `/dashboard/seller/purchases/[id]` | Purchase Details | Approved Seller |
| `/dashboard/seller/wishlist` | Wishlist | Approved Seller |
| `/dashboard/seller/payments` | Sales Payment History | Approved Seller |
| `/dashboard/seller/profile` | Profile (Business + Personal) | Approved Seller |

#### Admin Dashboard (Admins Only)

| Route | Page | Access |
|-------|------|--------|
| `/dashboard/admin` | Overview | Admin |
| `/dashboard/admin/users` | Manage Users | Admin |
| `/dashboard/admin/users/[id]` | User Details | Admin |
| `/dashboard/admin/sellers` | Manage Sellers | Admin |
| `/dashboard/admin/sellers/[id]` | Seller Details | Admin |
| `/dashboard/admin/listings` | Manage Listings | Admin |
| `/dashboard/admin/categories` | Manage Categories | Admin |
| `/dashboard/admin/orders` | Manage Orders | Admin |
| `/dashboard/admin/orders/[id]` | Order Details | Admin |
| `/dashboard/admin/transactions` | All Transactions | Admin |
| `/dashboard/admin/reviews` | Manage Reviews | Admin |
| `/dashboard/admin/analytics` | Detailed Analytics | Admin |

---

## Navigation Structure

### Navbar (Authenticated)

```
Logo | Home | Browse Listings | Categories | About | Contact
                               |
                               +-- Search Bar
                               |
                               +-- User Menu (avatar dropdown)
                                    |-- Dashboard (role-specific)
                                    |-- My Listings (sellers only)
                                    |-- My Orders
                                    |-- Profile Settings
                                    |-- Logout
```

### Navbar (Unauthenticated)

```
Logo | Home | Browse Listings | Categories | About | Contact | Search
                                                                |
                                                                +-- Login | Register
```

### Footer

```
Bechedaw Logo + Description
Quick Links: Home, Listings, Categories, About, Contact, Terms
Contact: Email, Phone, Address
Social: Facebook, X (new logo), Instagram, LinkedIn
Newsletter: Email input + Subscribe button (UI only)
Copyright: © 2024 Bechedaw.com
```

### Dashboard Sidebar Navigation

**User Dashboard:**
```
Overview
Orders
Wishlist
Reviews
Payments
Become Seller
Profile
```

**Seller Dashboard:**
```
Overview
My Listings
  + Create Listing
My Sales
My Purchases
Wishlist
Payments
Profile
```

**Admin Dashboard:**
```
Overview
Users
Sellers
Listings
Categories
Orders
Transactions
Reviews
Analytics
```

---

## Access Control Matrix

| Route | Public | Buyer (user) | Pending Seller | Rejected Seller | Approved Seller | Admin |
|-------|--------|--------------|----------------|-----------------|-----------------|-------|
| `/` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/listings*` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/categories*` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/checkout/*` | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ |
| `/payment/*` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/login`, `/register` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `/dashboard/user/*` | ❌ | ✅ | ✅ | ✅ | ✅* | ❌ |
| `/dashboard/seller/*` | ❌ | ❌ | Status page | Status page | ✅ | ❌ |
| `/dashboard/admin/*` | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

*Approved sellers can access buyer dashboard for purchase features

---

## Route Guards

### Server-Side (Dashboard Layout)

```typescript
// src/app/dashboard/layout.tsx
export default async function DashboardLayout({ children }) {
  const session = await getServerSession(); // BetterAuth server-side
  
  if (!session?.user) {
    redirect("/login");
  }
  
  const { role, sellerStatus } = session.user;
  
  // Role-based redirect
  if (role === 'admin') {
    // Allow /dashboard/admin/*
  } else if (role === 'seller') {
    if (sellerStatus !== 'approved') {
      redirect('/dashboard/user'); // Pending/rejected → user dashboard
    }
  } else {
    // Allow /dashboard/user/*
  }
  
  return <DashboardShell>{children}</DashboardShell>;
}
```

### Client-Side (UI Only)

```typescript
// src/hooks/useAuth.ts
export function useAuth() {
  const { data: session } = useSession();
  
  const canAccessSellerDashboard = 
    session?.user?.role === 'seller' && 
    session?.user?.sellerStatus === 'approved';
  
  const canAccessAdminDashboard = 
    session?.user?.role === 'admin';
  
  return { session, canAccessSellerDashboard, canAccessAdminDashboard };
}
```

### Usage in Components

```tsx
// Navbar UserMenu
{canAccessAdminDashboard && (
  <DropdownItem href="/dashboard/admin">Admin Dashboard</DropdownItem>
)}
{canAccessSellerDashboard && (
  <DropdownItem href="/dashboard/seller">Seller Dashboard</DropdownItem>
)}
{!canAccessSellerDashboard && session?.user?.role === 'seller' && (
  <DropdownItem href="/dashboard/user">Dashboard (Seller Pending)</DropdownItem>
)}
```

---

## URL Query Parameters

### Listings Page (`/listings`)

| Param | Type | Description | Example |
|-------|------|-------------|---------|
| `q` | string | Search query | `q=iphone` |
| `categoryId` | string | Category filter | `categoryId=507f1f77bcf86cd799439011` |
| `condition` | string | Condition filter | `condition=used` |
| `location` | string | Location filter | `location=dhaka` |
| `priceMin` | number | Min price (poisha) | `priceMin=1000000` |
| `priceMax` | number | Max price (poisha) | `priceMax=5000000` |
| `sort` | string | Sort order | `sort=price_asc` |
| `page` | number | Page number | `page=2` |
| `limit` | number | Items per page | `limit=12` |

### Sort Options

| Value | Description |
|-------|-------------|
| `price_asc` | Price: Low to High |
| `price_desc` | Price: High to Low |
| `newest` | Newest First |
| `popular` | Most Views |

### Pagination

- Default: 12 items per page
- Minimum 2 pages required (Challenge 2)
- URL updates on page change for shareability

---

## Deep Linking

### Notification Links

| Notification Type | Deep Link |
|-------------------|-----------|
| `listing_approved` | `/dashboard/seller/listings/[id]` |
| `listing_rejected` | `/dashboard/seller/listings/[id]` |
| `seller_approved` | `/dashboard/seller` |
| `seller_rejected` | `/dashboard/user/become-seller` |
| `order_placed` | `/dashboard/seller/sales/[orderId]` |
| `payment_success` | `/dashboard/user/orders/[orderId]` or `/dashboard/seller/sales/[orderId]` |
| `order_shipped` | `/dashboard/user/orders/[orderId]` |
| `order_delivered` | `/dashboard/seller/sales/[orderId]` |
| `review_received` | `/dashboard/seller/profile` |

### Shareable URLs

- Listing: `/listings/[id]` (public)
- Category: `/categories/[id]` (public)
- Profile: Not shareable (private)
- Orders: Not shareable (private, auth required)

---

## Route Refresh Behavior

### Requirement
> "Logged-in users must not be redirected to the login page when refreshing a private route."

### Implementation

1. **Server Components**: `getServerSession()` reads session cookie on every request
2. **Layout.tsx**: Runs on every navigation + refresh
3. **Session Cookie**: `better-auth.session_token` (HttpOnly, SameSite=Lax)
3. **BetterAuth Client**: Auto-refreshes access token via cookie

### Test Cases

| Scenario | Expected |
|----------|----------|
| Login → `/dashboard/user/orders` → Refresh (F5) | Stays on page |
| Login → `/dashboard/seller/listings` → Refresh | Stays on page |
| Login → `/dashboard/admin/users` → Refresh | Stays on page |
| Logout → `/dashboard/user` → Refresh | Redirects to `/login` |
| Expired session → Any dashboard → Refresh | Redirects to `/login` |

---

## Related Documents

- [Frontend Architecture](01-frontend-architecture.md)
- [Folder Structure](02-folder-structure.md)
- [Components](04-components.md)
- [Auth & API Integration](06-auth-session-api-integration.md)