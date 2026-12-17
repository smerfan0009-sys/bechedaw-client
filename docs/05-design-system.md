# Bechedaw Client - Design System

## Purpose

Defines the visual identity, design tokens, color palette, typography, spacing, and component styling for a unique, professional marketplace appearance.

---

## Visual Identity

### Brand Concept
Bechedaw.com = Trusted community marketplace for pre-owned goods in Bangladesh.

**Keywords**: Trustworthy, Organized, Accessible, Local, Sustainable

### Logo
- **Primary**: `logo.svg` (SVG, scalable)
- **Variants**: Full (logo + wordmark), Icon-only, Monochrome
- **Usage**: Navbar, Footer, Favicon, Loading states

### Favicon
- `favicon.ico` (32x32)
- Apple touch icon (180x180)
- Manifest icons (192x192, 512x512)

---

## Color Palette

### Primary Colors (Brand)

| Name | Hex | RGB | Usage |
|------|-----|-----|-------|
| Primary 50 | #F0F9FF | 240, 249, 255 | Light backgrounds |
| Primary 100 | #E0F2FE | 224, 242, 254 | Hover states |
| Primary 200 | #BAE6FD | 186, 230, 253 | Borders, dividers |
| Primary 300 | #7DD3FC | 125, 211, 252 | Secondary elements |
| Primary 400 | #38BDF8 | 56, 189, 248 | Links, icons |
| **Primary 500** | **#0EA5E9** | **14, 165, 233** | **Main brand color** |
| Primary 600 | #0284C7 | 2, 132, 199 | Buttons, primary actions |
| Primary 700 | #0369A1 | 3, 105, 161 | Hover buttons |
| Primary 800 | #075985 | 7, 89, 133 | Active states |
| Primary 900 | #0C4A6E | 12, 74, 110 | Text on light |

### Secondary Colors (Trust/Success)

| Name | Hex | Usage |
|------|-----|-------|
| Success 500 | #10B981 | Success states, confirmed orders |
| Success 600 | #059669 | Success buttons |
| Warning 500 | #F59E0B | Pending states, warnings |
| Warning 600 | #D97706 | Warning buttons |
| Error 500 | #EF4444 | Errors, cancelled, rejected |
| Error 600 | #DC2626 | Error buttons |

### Neutral Colors

| Name | Hex | Usage |
|------|-----|-------|
| Neutral 50 | #FAFAFA | Page backgrounds |
| Neutral 100 | #F5F5F5 | Card backgrounds |
| Neutral 200 | #E5E5E5 | Borders, inputs |
| Neutral 300 | #D4D4D4 | Disabled borders |
| Neutral 400 | #A3A3A3 | Placeholder text |
| Neutral 500 | #737373 | Secondary text |
| Neutral 600 | #525252 | Body text |
| Neutral 700 | #404040 | Headings |
| Neutral 800 | #262626 | Primary text |
| Neutral 900 | #171717 | High emphasis |

### Semantic Color Mapping

```css
/* Tailwind config mapping */
--color-primary: 14 165 233;        /* #0EA5E9 */
--color-primary-hover: 2 132 199;   /* #0284C7 */
--color-success: 16 185 129;        /* #10B981 */
--color-warning: 245 158 11;        /* #F59E0B */
--color-error: 239 68 68;           /* #EF4444 */

--color-bg-primary: 250 250 250;    /* #FAFAFA */
--color-bg-card: 255 255 255;       /* #FFFFFF */
--color-bg-hover: 245 245 245;      /* #F5F5F5 */

--color-text-primary: 23 23 23;     /* #171717 */
--color-text-secondary: 82 82 82;   /* #525252 */
--color-text-muted: 115 115 115;    /* #737373 */

--color-border: 229 229 229;        /* #E5E5E5 */
--color-border-focus: 14 165 233;   /* Primary 500 */
```

---

## Typography

### Font Families

| Family | Usage | Fallback |
|--------|-------|----------|
| **Inter** | All UI text, headings, body | system-ui, sans-serif |
| **JetBrains Mono** | Code, monetary amounts | monospace |

### Type Scale

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| H1 (Page Title) | 36px / 2.25rem | 700 | 1.2 | -0.02em |
| H2 (Section) | 30px / 1.875rem | 600 | 1.3 | -0.01em |
| H3 (Card Title) | 24px / 1.5rem | 600 | 1.4 | 0 |
| H4 (Subsection) | 20px / 1.25rem | 600 | 1.4 | 0 |
| Body Large | 18px / 1.125rem | 400 | 1.6 | 0 |
| **Body** | **16px / 1rem** | **400** | **1.6** | **0** |
| Body Small | 14px / 0.875rem | 400 | 1.5 | 0 |
| Caption | 12px / 0.75rem | 400 | 1.4 | 0.01em |
| Button | 14px / 0.875rem | 500 | 1.5 | 0.02em |
| Price | 20px / 1.25rem | 600 | 1.3 | 0 |

### Responsive Typography

```css
/* Fluid type scaling */
h1 { font-size: clamp(2rem, 5vw, 2.25rem); }
h2 { font-size: clamp(1.5rem, 4vw, 1.875rem); }
h3 { font-size: clamp(1.25rem, 3vw, 1.5rem); }
```

---

## Spacing System

### Base Unit: 4px (0.25rem)

| Token | Value | Usage |
|-------|-------|-------|
| space-1 | 4px | Icon gaps, inline elements |
| space-2 | 8px | Form fields, button padding |
| space-3 | 12px | Card padding, small gaps |
| **space-4** | **16px** | **Default component padding** |
| space-5 | 20px | Medium gaps |
| space-6 | 24px | Section spacing, card gaps |
| space-8 | 32px | Large section spacing |
| space-10 | 40px | Page section spacing |
| space-12 | 48px | Major section spacing |
| space-16 | 64px | Hero sections |

### Layout Spacing

```css
/* Container */
.container { max-width: 1280px; margin: 0 auto; padding: 0 1rem; }
@media (min-width: 640px) { .container { padding: 0 1.5rem; } }
@media (min-width: 1024px) { .container { padding: 0 2rem; } }

/* Grid gaps */
.grid-cards { gap: 1.5rem; }      /* 24px */
.grid-dashboard { gap: 1.5rem; }  /* 24px */
.grid-form { gap: 1rem; }         /* 16px */
```

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| radius-none | 0 | Tables, full-width elements |
| radius-sm | 4px | Badges, tags, small inputs |
| **radius-md** | **8px** | **Cards, buttons, inputs, modals** |
| radius-lg | 12px | Large cards, drawers |
| radius-xl | 16px | Hero sections, featured cards |
| radius-full | 9999px | Avatars, pills, badges |

---

## Shadows

| Token | Value | Usage |
|-------|-------|-------|
| shadow-none | none | Flat elements |
| shadow-sm | 0 1px 2px rgba(0,0,0,0.05) | Cards (hover) |
| **shadow-md** | **0 4px 6px rgba(0,0,0,0.07)** | **Default cards** |
| shadow-lg | 0 10px 15px rgba(0,0,0,0.1) | Modals, dropdowns |
| shadow-xl | 0 20px 25px rgba(0,0,0,0.15) | Drawers, mobile menus |
| shadow-inner | inset 0 2px 4px rgba(0,0,0,0.06) | Inputs focus |

---

## Component Styling Patterns

### Buttons

```typescript
// Primary
btn-primary: bg-primary-600 text-white hover:bg-primary-700 
  active:bg-primary-800 focus:ring-2 focus:ring-primary-500

// Secondary
btn-secondary: bg-neutral-100 text-neutral-900 hover:bg-neutral-200
  active:bg-neutral-300 focus:ring-2 focus:ring-neutral-400

// Outline
btn-outline: border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50
  focus:ring-2 focus:ring-primary-500

// Ghost
btn-ghost: bg-transparent text-neutral-600 hover:bg-neutral-100

// Destructive
btn-destructive: bg-error-600 text-white hover:bg-error-700
  focus:ring-2 focus:ring-error-500

// Sizes
btn-sm: px-3 py-1.5 text-sm
btn-md: px-4 py-2 text-sm        /* Default */
btn-lg: px-6 py-3 text-base
btn-icon: p-2                     /* Square */
```

### Cards

```typescript
// Default card
card: bg-white rounded-md border border-neutral-200 shadow-md
  hover:shadow-lg transition-shadow

// Interactive card
card-interactive: card cursor-pointer hover:border-primary-300

// Featured card
card-featured: border-2 border-primary-200 bg-primary-50

// Dashboard stat card
stat-card: bg-white rounded-lg border border-neutral-200 p-6
```

### Form Inputs

```typescript
// Input
input: w-full px-4 py-2.5 rounded-md border border-neutral-300 
  bg-white text-neutral-900 placeholder-neutral-400
  focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20
  disabled:bg-neutral-100 disabled:cursor-not-allowed

// Select
select: appearance-none bg-white
  /* Custom dropdown arrow */

// Textarea
textarea: min-h-[100px] resize-y

// Label
label: block text-sm font-medium text-neutral-700 mb-1.5

// Error
input-error: border-error-500 focus:border-error-500 focus:ring-error-500/20
error-text: text-sm text-error-600 mt-1
```

### Badges (Status)

```typescript
badge-base: inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium

// Listing statuses
badge-pending: bg-warning-100 text-warning-800
badge-active: bg-success-100 text-success-800
badge-rejected: bg-error-100 text-error-800
badge-reserved: bg-primary-100 text-primary-800
badge-sold: bg-neutral-100 text-neutral-600

// Order statuses
badge-confirmed: bg-primary-100 text-primary-800
badge-shipped: bg-blue-100 text-blue-800
badge-delivered: bg-success-100 text-success-800
badge-cancelled: bg-neutral-100 text-neutral-600
badge-refunded: bg-warning-100 text-warning-800

// Payment statuses
badge-paid: bg-success-100 text-success-800
badge-pending: bg-warning-100 text-warning-800
badge-failed: bg-error-100 text-error-800
badge-refunded: bg-neutral-100 text-neutral-600

// Seller statuses
badge-approved: bg-success-100 text-success-800
badge-suspended: bg-error-100 text-error-800
```

### Condition Badges

```typescript
condition-new: bg-green-100 text-green-800
condition-like-new: bg-blue-100 text-blue-800
condition-used: bg-amber-100 text-amber-800
condition-refurbished: bg-purple-100 text-purple-800
```

---

## Animation & Motion

### Transitions

```typescript
// Default transition
transition-default: transition-all duration-200 ease-out

// Hover lift
hover-lift: transition-transform duration-200 hover:-translate-y-0.5

// Image zoom
image-zoom: transition-transform duration-300 hover:scale-105

// Fade in/out
fade-in: animate-fade-in (0.2s)
fade-out: animate-fade-out (0.15s)

// Slide up
slide-up: animate-slide-up (0.3s, cubic-bezier(0.4, 0, 0.2, 1))

// Shimmer (skeleton)
shimmer: animate-shimmer (1.5s infinite)
```

### Framer Motion Variants

```typescript
// Page entrance
pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3, ease: 'easeOut' }
};

// Stagger children
containerVariants = {
  animate: { transition: { staggerChildren: 0.1 } }
};

// Card hover
cardVariants = {
  hover: { y: -4, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }
};
```

---

## Responsive Breakpoints

| Breakpoint | Min Width | Target |
|------------|-----------|--------|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large screens |

### Container Widths

```css
/* Max widths */
max-w-sm: 640px
max-w-md: 768px
max-w-lg: 1024px
max-w-xl: 1280px      /* Default container */
max-w-2xl: 1536px
max-w-full: 100%
```

### Grid Patterns

```css
/* Listing grid */
grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6

/* Dashboard stats */
grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6

/* Form fields */
grid-cols-1 md:grid-cols-2 gap-4

/* Two column layout */
grid-cols-1 lg:grid-cols-2 gap-8
```

---

## Dark Mode (Future)

```css
/* CSS variables for dark mode */
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg-primary: 17 17 17;        /* #111117 */
    --color-bg-card: 24 24 27;           /* #18181B */
    --color-bg-hover: 39 39 42;          /* #27272A */
    --color-text-primary: 250 250 250;   /* #FAFAFA */
    --color-text-secondary: 161 161 170; /* #A1A1AA */
    --color-border: 63 63 70;            /* #3F3F46 */
  }
}
```

---

## Accessibility

### Color Contrast (WCAG AA)

| Text Size | Min Contrast | Our Colors |
|-----------|-------------|------------|
| Normal (≥16px) | 4.5:1 | Neutral 900 on Neutral 50 = 15.8:1 ✅ |
| Large (≥18px bold) | 3:1 | Primary 600 on White = 4.6:1 ✅ |
| UI Components | 3:1 | Primary 600 on White = 4.6:1 ✅ |

### Focus Styles

```css
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Skip link */
.skip-link {
  position: absolute;
  top: -100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.5rem 1rem;
  background: var(--color-primary);
  color: white;
  z-index: 100;
}
.skip-link:focus {
  top: 1rem;
}
```

---

## Icon System

- **Library**: Lucide React (consistent, tree-shakeable)
- **Size**: 16px (default), 20px (lg), 24px (xl)
- **Stroke**: 2px (consistent weight)
- **Usage**: `<Icon className="w-5 h-5" />`

---

## Related Documents

- [Components](04-components.md)
- [Frontend Architecture](01-frontend-architecture.md)
- [Routes & Navigation](03-routes-navigation.md)