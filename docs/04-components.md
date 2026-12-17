# Bechedaw Client - Component Catalog

## Purpose

Documents all React components, their responsibilities, props, and usage patterns.

---

## Component Hierarchy

```
App Layout
├── (site) Layout
│   ├── Navbar
│   │   ├── Logo
│   │   ├── SearchBar
│   │   ├── MobileMenu
│   │   └── UserMenu
│   ├── Footer
│   └── Page Content
│       ├── Home
│       │   ├── Hero
│       │   ├── FeaturedListings
│       │   ├── HowItWorks
│       │   ├── PopularCategories
│       │   ├── WhyChoose
│       │   ├── Testimonials
│       │   └── CTA
│       ├── Listings
│       │   ├── ListingFilters
│       │   ├── SortSelect
│       │   ├── ListingGrid
│       │   │   └── ListingCard[]
│       │   └── Pagination
│       ├── Listing Details
│       │   ├── ImageGallery
│       │   ├── ConditionBadge
│       │   └── Buy Now → Checkout
│       ├── Categories
│       ├── Checkout
│       │   ├── ShippingForm
│       │   └── PaymentButton
│       └── Payment Result Pages
│
├── (auth) Layout
│   ├── LoginForm
│   └── RegisterForm
│
└── Dashboard Layout
    ├── DashboardShell
    │   ├── Sidebar
    │   ├── Header
    │   │   ├── NotificationBell
    │   │   └── User Profile
    │   └── Page Content
    │       ├── User Dashboard
    │       │   ├── StatCard[]
    │       │   ├── OrderList
    │       │   ├── OrderTimeline
    │       │   ├── ReviewForm
    │       │   ├── ListingCard[] (wishlist)
    │       │   ├── ProfileForm
    │       │   └── SellerApplicationForm
    │       ├── Seller Dashboard
    │       │   ├── StatCard[]
    │       │   ├── ListingGrid (with actions)
    │       │   ├── ListingForm
    │       │   ├── OrderList (sales)
    │       │   ├── OrderList (purchases)
    │       │   ├── ProfileForm (business)
    │       │   └── Status Banner (pending/rejected)
    │       └── Admin Dashboard
    │           ├── StatCard[]
    │           ├── Charts
    │           ├── DataTable (users, sellers, listings, orders)
    │           ├── ProfileForm (admin user mgmt)
    │           └── CategoryForm
    │
    ├── AI Assistant (Global Floating)
    │   ├── ChatWidget
    │   │   ├── ChatMessages
    │   │   ├── MessageInput
    │   │   └── LoadingIndicator
    │   └── Toggle Button
    │
    └── Shared/Global
        ├── Toast Container
        ├── ConfirmDialog
        ├── EmptyState
        ├── ErrorState
        ├── StatusBadge
        └── Skeleton Loaders
```

---

## Component Details

### Site Components (`src/components/site/`)

#### `Navbar.tsx`
**Props**: None (uses context/hooks)
**Responsibilities**:
- Logo, navigation links
- Search bar (debounced, redirects to `/listings`)
- Mobile hamburger menu
- User menu (authenticated)
- Responsive: collapses to drawer on mobile

#### `Footer.tsx`
**Props**: None
**Responsibilities**:
- Logo + description
- Quick links (Home, Listings, Categories, About, Contact, Terms)
- Contact info + social links (X logo)
- Newsletter section (UI only)
- Copyright

#### `SearchBar.tsx`
**Props**: 
```typescript
interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
}
```
**Responsibilities**:
- Controlled input
- Debounced search (300ms)
- Keyboard accessible (Enter to search)
- Clear button

#### `UserMenu.tsx`
**Props**: None (uses `useAuth`)
**Responsibilities**:
- Avatar + name
- Dropdown with role-specific links
- Logout action
- Keyboard navigation (ESC to close, arrow keys)

---

### Home Components (`src/components/home/`)

#### `Hero.tsx`
**Props**: None (static content)
**Responsibilities**:
- Headline, subheadline
- Primary CTA: "Start Selling" → `/register?role=sell`
- Secondary CTA: "Explore Listings" → `/listings`
- Background image with overlay
- Motion animations (fade-in, slide-up)

#### `FeaturedListings.tsx`
**Props**: 
```typescript
interface FeaturedListingsProps {
  listings: Listing[];
  isLoading?: boolean;
}
```
**Responsibilities**:
- Loads from `/api/listings/featured`
- Skeleton grid while loading
- Empty state if none
- Links to listing details

#### `HowItWorks.tsx`
**Props**: None
**Responsibilities**:
- 4-step process with icons
- Steps: Register → List/Buy → Transact → Review

#### `PopularCategories.tsx`
**Props**: `categories: Category[]`
**Responsibilities**:
- Category cards with images
- Hover effects
- Links to `/categories/[id]`

#### `WhyChoose.tsx`
**Props**: None
**Responsibilities**:
- 5 benefit cards: Verified Sellers, Moderated Listings, Secure Payments, Community Reviews, AI Assistant

#### `Testimonials.tsx`
**Props**: `reviews: Review[]`
**Responsibilities**:
- Carousel or grid of reviews
- Rating stars, comment, reviewer name
- Links to seller profiles

#### `CTA.tsx`
**Props**: None
**Responsibilities**:
- "Start Selling Today" section
- CTA button to `/become-seller`

---

### Listing Components (`src/components/listing/`)

#### `ListingCard.tsx`
**Props**:
```typescript
interface ListingCardProps {
  listing: Listing;
  variant?: 'default' | 'compact' | 'featured';
  showSeller?: boolean;
  onClick?: () => void;
}
```
**Responsibilities**:
- Image (Next.js Image, optimized)
- Title, truncated description
- Price (formatted BDT)
- Category, ConditionBadge
- Location, views
- Seller name (optional)
- Hover: shadow lift, image zoom
- Accessible: focus ring, alt text

#### `ListingCardSkeleton.tsx`
**Props**: `variant?: 'default' | 'compact'`
**Responsibilities**:
- Animated shimmer placeholder
- Matches ListingCard dimensions exactly

#### `ListingGrid.tsx`
**Props**:
```typescript
interface ListingGridProps {
  listings: Listing[];
  isLoading?: boolean;
  emptyMessage?: string;
  skeletonCount?: number;
}
```
**Responsibilities**:
- Responsive grid: 1 col mobile, 2 tablet, 3 desktop, 4 xl
- Skeleton loader when loading
- EmptyState when no listings

#### `ListingFilters.tsx`
**Props**:
```typescript
interface ListingFiltersProps {
  categories: Category[];
  selected: FilterState;
  onChange: (filters: FilterState) => void;
}
```
**Responsibilities**:
- Category dropdown/multi-select
- Condition checkboxes
- Location input
- Price range (min/max inputs)
- "Clear Filters" button
- Collapsible on mobile

#### `SortSelect.tsx`
**Props**:
```typescript
interface SortSelectProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}
```
**Responsibilities**:
- Dropdown with sort options
- Updates URL query param

#### `Pagination.tsx`
**Props**:
```typescript
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
```
**Responsibilities**:
- Previous/Next buttons
- Page numbers (max 5 visible)
- First/Last buttons
- Updates URL query param

#### `ImageGallery.tsx`
**Props**: `images: string[]`
**Responsibilities**:
- Main image + thumbnails
- Click thumbnail → main
- Keyboard navigation (arrows)
- Full-screen modal on click
- Swipe on mobile

#### `ConditionBadge.tsx`
**Props**: `condition: Condition`
**Responsibilities**:
- Color-coded badge:
  - New: Green
  - Like New: Blue
  - Used: Amber
  - Refurbished: Purple
- Consistent styling across app

---

### Auth Components (`src/components/auth/`)

#### `LoginForm.tsx`
**Props**: None
**Responsibilities**:
- Email + password fields
- Validation (Zod)
- "Remember me" checkbox
- Google OAuth button
- Link to register
- Error handling (toast)

#### `RegisterForm.tsx`
**Props**: None
**Responsibilities**:
- Name, email, password, confirm password
- Role selection: Radio (Buy / Sell)
- Profile image upload (optional)
- Password validation (client + server)
- Google OAuth button
- Link to login
- On submit: calls BetterAuth client

---

### Checkout Components (`src/components/checkout/`)

#### `ShippingForm.tsx`
**Props**:
```typescript
interface ShippingFormProps {
  listing: Listing;
  onSubmit: (data: ShippingData) => void;
  isLoading?: boolean;
}
```
**Responsibilities**:
- Name, phone, address, city
- Validation (required, phone format)
- Order summary (listing image, title, price)
- "Continue to Payment" button
- On submit: creates order, redirects to payment

#### `PaymentButton.tsx`
**Props**:
```typescript
interface PaymentButtonProps {
  orderId: string;
  isLoading?: boolean;
}
```
**Responsibilities**:
- Calls `/api/payments/init`
- Redirects to SSLCommerz URL
- Loading spinner during init

---

### Dashboard Components (`src/components/dashboard/`)

#### `DashboardShell.tsx`
**Props**: `children: React.ReactNode`
**Responsibilities**:
- Sidebar (collapsible)
- Header with NotificationBell + User avatar
- Main content area
- Responsive: sidebar drawer on mobile

#### `Sidebar.tsx`
**Props**: `items: NavItem[], activeItem: string`
**Responsibilities**:
- Role-specific navigation
- Collapsible (icon-only mode)
- Active state highlighting
- Mobile: slide-in drawer

#### `Header.tsx`
**Props**: `user: User`
**Responsibilities**:
- Page title
- NotificationBell
- User avatar + dropdown

#### `NotificationBell.tsx`
**Props**: None (uses `useNotifications`)
**Responsibilities**:
- Unread count badge
- Dropdown with recent notifications
- Mark read / mark all read
- Link to related page

#### `StatCard.tsx`
**Props**:
```typescript
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; label: string };
  color?: 'blue' | 'green' | 'amber' | 'red';
}
```
**Responsibilities**:
- Metric display with icon
- Optional trend indicator
- Consistent styling

#### `Charts.tsx`
**Props**:
```typescript
interface ChartsProps {
  data: ChartDataPoint[];
  type: 'line' | 'bar' | 'area';
  xKey: string;
  yKeys: string[];
  colors?: string[];
}
```
**Responsibilities**:
- Recharts or Chart.js wrapper
- Responsive container
- Tooltip, legend
- Loading skeleton

#### `DataTable.tsx`
**Props**:
```typescript
interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  pagination?: PaginationState;
  onPaginationChange?: (page: number) => void;
  rowActions?: RowAction<T>[];
  isLoading?: boolean;
}
```
**Responsibilities**:
- Sortable columns
- Pagination
- Row actions (edit, delete, view)
- Responsive: horizontal scroll on mobile
- Empty state

#### `OrderList.tsx`
**Props**: `orders: Order[], type: 'purchases' | 'sales'`
**Responsibilities**:
- Table with: ID, Listing, Amount, Status, Payment Status, Actions
- Status badges
- Actions: View, Cancel, Ship, Deliver (context-aware)

#### `OrderTimeline.tsx`
**Props**: `order: Order`
**Responsibilities**:
- Visual timeline: Pending → Confirmed → Shipped → Delivered
- Current step highlighted
- Timestamps for completed steps
- Cancelled/Refunded states

#### `ReviewForm.tsx`
**Props**: `orderId: string, onSubmit: (data) => void`
**Responsibilities**:
- Star rating (1-5)
- Comment textarea
- Validation (required rating)
- Submit → `/api/reviews`

#### `ListingForm.tsx`
**Props**: `initialData?: Listing, onSubmit: (data) => void`
**Responsibilities**:
- Title, Description (rich text or textarea)
- Category select
- Condition select
- Price input (BDT)
- Location input
- Image upload (drag-drop, preview, max 10)
- Submit → create or update listing

#### `ProfileForm.tsx`
**Props**: `user: User, isSeller: boolean`
**Responsibilities**:
- Personal: Name, email, phone, address, avatar
- Business (sellers): Business name, description
- Password change (optional)
- Two columns on desktop

#### `SellerApplicationForm.tsx`
**Props**: `application?: SellerApplication, onSubmit: (data) => void`
**Responsibilities**:
- Business name, description
- NID document upload (private storage)
- Status display (pending/approved/rejected)
- Rejection reason display
- Submit → `/api/seller-applications`

---

### AI Assistant Components (`src/components/ai-assistant/`)

#### `ChatWidget.tsx`
**Props**: None
**Responsibilities**:
- Floating button (bottom-right)
- Toggle panel open/close
- Persistent state (localStorage)
- Minimized/maximized states

#### `ChatMessages.tsx`
**Props**: `messages: Message[]`
**Responsibilities**:
- Message list (user + assistant)
- Auto-scroll to bottom
- Timestamp
- Loading indicator for assistant

#### `MessageInput.tsx`
**Props**: `onSend: (message: string) => void, disabled?: boolean`
**Responsibilities**:
- Textarea with enter-to-send
- Character count
- Disabled during loading

#### `LoadingIndicator.tsx`
**Props**: None
**Responsibilities**:
- Animated typing indicator
- "Bechedaw Assistant is thinking..."

---

### Shared Components (`src/components/shared/`)

#### `EmptyState.tsx`
**Props**: `icon, title, description, action?`
**Responsibilities**:
- Consistent empty state design
- Optional CTA button

#### `ErrorState.tsx`
**Props**: `title, description, onRetry?`
**Responsibilities**:
- Error display with retry button

#### `ConfirmDialog.tsx`
**Props**: `open, title, description, onConfirm, onCancel, variant?`
**Responsibilities**:
- Modal confirmation
- Variants: default, destructive
- Focus trap, ESC to close

#### `StatusBadge.tsx`
**Props**: `status: string, type: 'listing' | 'order' | 'payment' | 'seller'`
**Responsibilities**:
- Color-coded badges for all status types
- Consistent across app

#### `Toast.tsx`
**Props**: `toasts: Toast[]`
**Responsibilities**:
- Toast container (top-right)
- Auto-dismiss (5s)
- Types: success, error, warning, info
- Action button support

#### `Skeleton.tsx`
**Props**: `variant: 'text' | 'card' | 'table' | 'avatar'`
**Responsibilities**:
- Animated shimmer placeholders
- Matches real component dimensions

---

## Component Usage Guidelines

### Server vs Client Components

| Pattern | When |
|---------|------|
| Default Server Component | Data display, layouts, static content |
| `'use client'` | Forms, modals, dropdowns, charts, interactivity |
| Client wrapper | Page with interactive children |

### Props Design

```typescript
// Good: Explicit, typed props
interface ListingCardProps {
  listing: Listing;
  variant?: 'default' | 'compact';
  onClick?: () => void;
}

// Avoid: Any, optional everything
interface BadProps {
  data?: any;
  config?: any;
}
```

### Styling

- Tailwind utility classes
- `cn()` utility for conditional classes
- Consistent spacing: `gap-4`, `p-4`, `space-y-4`
- Responsive: `md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`

### Accessibility

- Semantic HTML
- `aria-label` for icon buttons
- Focus management in modals
- Color contrast (WCAG AA)
- Keyboard navigation

---

## Related Documents

- [Folder Structure](02-folder-structure.md)
- [Routes & Navigation](03-routes-navigation.md)
- [Design System](05-design-system.md)
- [Frontend Architecture](01-frontend-architecture.md)