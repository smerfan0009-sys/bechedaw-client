# Bechedaw Client - Testing Strategy

## Purpose

Defines the client testing approach: unit tests, E2E tests, critical flows, and acceptance criteria.

---

## Test Pyramid

```
                    ┌─────────────┐
                    │   E2E       │  ← Critical user flows
                    │  (Playwright)│
               ┌────┴────────────┴────┐
               │    Component         │  ← UI component behavior
               │    (Vitest + RTL)    │
         ┌─────┴──────────────────────┴─────┐
         │         Unit                     │  ← Utilities, hooks, logic
         │    (Vitest)                      │
         └──────────────────────────────────┘
```

---

## Unit Tests (`tests/unit/`)

### Framework: Vitest + React Testing Library

```typescript
// tests/unit/components/listing/ListingCard.test.tsx
import { render, screen } from "@testing-library/react";
import { ListingCard } from "@/components/listing/ListingCard";

describe("ListingCard", () => {
  const mockListing = {
    _id: "123",
    title: "iPhone 13 Pro",
    price: 5000000, // 50,000 BDT
    condition: "like-new",
    location: "Dhaka, Gulshan",
    images: ["https://ibb.co/image.jpg"],
    categoryName: "Electronics",
    views: 42,
    sellerName: "John Doe",
  };

  it("renders listing details correctly", () => {
    render(<ListingCard listing={mockListing} />);
    
    expect(screen.getByText("iPhone 13 Pro")).toBeInTheDocument();
    expect(screen.getByText("৳50,000")).toBeInTheDocument();
    expect(screen.getByText("Like New")).toBeInTheDocument();
    expect(screen.getByText("Dhaka, Gulshan")).toBeInTheDocument();
    expect(screen.getByAltText("iPhone 13 Pro")).toHaveAttribute(
      "src",
      "https://ibb.co/image.jpg"
    );
  });

  it("shows skeleton when loading", () => {
    render(<ListingCardSkeleton />);
    expect(screen.getByTestId("skeleton-card")).toBeInTheDocument();
  });

  it("handles missing optional fields", () => {
    const minimalListing = { ...mockListing, sellerName: undefined };
    render(<ListingCard listing={minimalListing} />);
    expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
  });
});
```

### Utility Tests

```typescript
// tests/unit/lib/utils.test.ts
import { formatCurrency, cn } from "@/lib/utils";

describe("formatCurrency", () => {
  it("formats poisha to BDT", () => {
    expect(formatCurrency(5000000)).toBe("৳50,000");
    expect(formatCurrency(123456)).toBe("৳1,234.56");
    expect(formatCurrency(0)).toBe("৳0");
  });

  it("handles negative values", () => {
    expect(formatCurrency(-1000)).toBe("-৳10.00");
  });
});

describe("cn (classnames utility)", () => {
  it("joins class names", () => {
    expect(cn("base", "active")).toBe("base active");
  });

  it("handles conditional classes", () => {
    expect(cn("base", true && "active", false && "hidden")).toBe("base active");
  });

  it("handles objects", () => {
    expect(cn({ active: true, disabled: false })).toBe("active");
  });
});
```

### Hook Tests

```typescript
// tests/unit/hooks/useAuth.test.ts
import { renderHook, act } from "@testing-library/react";
import { useAuth } from "@/hooks/useAuth";
import { authClient } from "@/lib/auth-client";

vi.mock("@/lib/auth-client");

describe("useAuth", () => {
  it("returns authenticated state", () => {
    vi.mocked(authClient.useSession).mockReturnValue({
      data: { user: { id: "1", name: "Test", role: "user" } },
      isPending: false,
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.name).toBe("Test");
    expect(result.current.canAccessUserDashboard).toBe(true);
  });

  it("returns unauthenticated state", () => {
    vi.mocked(authClient.useSession).mockReturnValue({
      data: null,
      isPending: false,
      error: null,
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });
});
```

---

## E2E Tests (`tests/e2e/`)

### Framework: Playwright

```typescript
// tests/e2e/auth-flow.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Authentication Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("buyer can register and access dashboard", async ({ page }) => {
    await page.goto("/register");
    
    await page.fill('[name="name"]', "Test Buyer");
    await page.fill('[name="email"]', "buyer@test.com");
    await page.fill('[name="password"]', "Password123");
    await page.fill('[name="confirmPassword"]', "Password123");
    await page.selectOption('[name="role"]', "buy");
    
    // Upload profile image (optional)
    await page.setInputFiles('[name="image"]', "test-files/avatar.jpg");
    
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL("/dashboard/user");
    await expect(page.locator("text=Total Orders")).toBeVisible();
    await expect(page.locator("text=Test Buyer")).toBeVisible();
  });

  test("seller registration creates pending application", async ({ page }) => {
    await page.goto("/register");
    
    await page.fill('[name="name"]', "Test Seller");
    await page.fill('[name="email"]', "seller@test.com");
    await page.fill('[name="password"]', "Password123");
    await page.fill('[name="confirmPassword"]', "Password123");
    await page.selectOption('[name="role"]', "sell");
    
    await page.click('button[type="submit"]');
    
    // Should redirect to user dashboard (pending seller)
    await expect(page).toHaveURL("/dashboard/user");
    await expect(page.locator("text=Seller Application Pending")).toBeVisible();
    await expect(page.locator("text=My Listings")).not.toBeVisible();
  });

  test("login persists after page refresh", async ({ page }) => {
    await login(page, "buyer@test.com", "Password123");
    
    // Navigate to dashboard
    await page.goto("/dashboard/user/orders");
    await expect(page.locator("text=My Orders")).toBeVisible();
    
    // Refresh page
    await page.reload();
    
    // Should NOT redirect to login
    await expect(page).toHaveURL("/dashboard/user/orders");
    await expect(page.locator("text=My Orders")).toBeVisible();
  });

  test("unauthorized access redirects to unauthorized page", async ({ page }) => {
    await login(page, "buyer@test.com", "Password123");
    
    // Try to access admin dashboard
    await page.goto("/dashboard/admin");
    
    await expect(page).toHaveURL("/unauthorized");
    await expect(page.locator("text=Unauthorized")).toBeVisible();
  });
});

// Helper function
async function login(page, email, password) {
  await page.goto("/login");
  await page.fill('[name="email"]', email);
  await page.fill('[name="password"]', password);
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL("/dashboard/user");
}
```

### Checkout Flow

```typescript
// tests/e2e/checkout-flow.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Checkout & Payment Flow", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "buyer@test.com", "Password123");
  });

  test("buyer can purchase listing", async ({ page }) => {
    // Go to listings
    await page.goto("/listings");
    
    // Wait for listings to load
    await expect(page.locator('[data-testid="listing-card"]').first()).toBeVisible();
    
    // Click first listing
    await page.locator('[data-testid="listing-card"]').first().click();
    
    // Verify on details page
    await expect(page.locator("text=Buy Now")).toBeVisible();
    
    // Click Buy Now
    await page.click("text=Buy Now");
    
    // Should be on checkout page
    await expect(page).toHaveURL(/\/checkout\//);
    
    // Fill shipping form
    await page.fill('[name="name"]', "Test Buyer");
    await page.fill('[name="phone"]', "01700000000");
    await page.fill('[name="address"]', "123 Test Street");
    await page.fill('[name="city"]', "Dhaka");
    
    await page.click('button:has-text("Continue to Payment")');
    
    // Should redirect to SSLCommerz (sandbox)
    await expect(page).toHaveURL(/sslcommerz/);
  });
}
```

### Dashboard Access

```typescript
// tests/e2e/dashboard-access.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Dashboard Role Access", () => {
  test("pending seller sees status page", async ({ page }) => {
    await login(page, "pending-seller@test.com", "Password123");
    await page.goto("/dashboard/seller");
    
    await expect(page.locator("text=Seller Application Pending")).toBeVisible();
    await expect(page.locator("text=My Listings")).not.toBeVisible();
  });

  test("approved seller accesses seller dashboard", async ({ page }) => {
    await login(page, "approved-seller@test.com", "Password123");
    await page.goto("/dashboard/seller");
    
    await expect(page.locator("text=My Listings")).toBeVisible();
    await expect(page.locator("text=Create Listing")).toBeVisible();
  });

  test("admin accesses admin dashboard", async ({ page }) => {
    await login(page, "admin@test.com", "AdminPass123");
    await page.goto("/dashboard/admin");
    
    await expect(page.locator("text=Total Users")).toBeVisible();
    await expect(page.locator("text=Manage Users")).toBeVisible();
  });
}
```

### Listing Search

```typescript
// tests/e2e/listing-search.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Listing Search & Filtering", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/listings");
  });

  test("search by keyword", async ({ page }) => {
    await page.fill('[data-testid="search-input"]', "iphone");
    await page.press('[data-testid="search-input"]', "Enter");
    
    await expect(page).toHaveURL(/\/listings\?q=iphone/);
    await expect(page.locator('[data-testid="listing-card"]')).toContainText("iPhone");
  });

  test("filter by category", async ({ page }) => {
    await page.selectOption('[data-testid="category-filter"]', "Electronics");
    
    await expect(page).toHaveURL(/\/listings\?categoryId=/);
    await expect(page.locator('[data-testid="listing-card"]')).toContainText("Electronics");
  });

  test("filter by price range", async ({ page }) => {
    await page.fill('[data-testid="price-min"]', "10000");
    await page.fill('[data-testid="price-max"]', "50000");
    await page.click('[data-testid="apply-filters"]');
    
    await expect(page).toHaveURL(/\/listings\?priceMin=1000000&priceMax=5000000/);
  });

  test("sort by price low to high", async ({ page }) => {
    await page.selectOption('[data-testid="sort-select"]', "price_asc");
    
    await expect(page).toHaveURL(/\/listings\?sort=price_asc/);
  });

  test("pagination works", async ({ page }) => {
    // Go to page 2
    await page.click('[data-testid="pagination-next"]');
    
    await expect(page).toHaveURL(/\/listings\?page=2/);
    
    // Go back to page 1
    await page.click('[data-testid="pagination-prev"]');
    
    await expect(page).toHaveURL(/\/listings(\?page=1)?$/);
  });
});
```

### AI Assistant

```typescript
// tests/e2e/ai-assistant.spec.ts
import { test, expect } from "@playwright/test";

test.describe("AI Assistant", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("chat widget opens and sends message", async ({ page }) => {
    // Click floating button
    await page.click('[data-testid="ai-chat-toggle"]');
    
    // Wait for widget to open
    await expect(page.locator('[data-testid="ai-chat-widget"]')).toBeVisible();
    
    // Type message
    await page.fill('[data-testid="ai-message-input"]', "I need a used iPhone under 30000 BDT");
    await page.press('[data-testid="ai-message-input"]', "Enter");
    
    // Wait for loading indicator
    await expect(page.locator('[data-testid="ai-loading"]')).toBeVisible();
    
    // Wait for response
    await expect(page.locator('[data-testid="ai-message"]').last()).toBeVisible({ timeout: 10000 });
    
    // Should contain listing suggestions
    await expect(page.locator('[data-testid="ai-suggested-listings"]')).toBeVisible();
  });
});
```

---

## Test Configuration

### Vitest Config

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@lib": path.resolve(__dirname, "./src/lib"),
      "@hooks": path.resolve(__dirname, "./src/hooks"),
      "@types": path.resolve(__dirname, "./src/types"),
    },
  },
});
```

### Playwright Config

```typescript
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "Mobile Safari",
      use: { ...devices["iPhone 12"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
```

---

## Test Data & Fixtures

```typescript
// tests/fixtures/listings.ts
export const mockListings = [
  {
    _id: "1",
    title: "iPhone 13 Pro",
    description: "Excellent condition, 256GB",
    price: 5000000,
    condition: "like-new",
    location: "Dhaka, Gulshan",
    images: ["https://ibb.co/iphone1.jpg"],
    categoryName: "Electronics",
    views: 42,
    sellerName: "John Doe",
    status: "active",
  },
  // ...
];

// tests/fixtures/users.ts
export const testUsers = {
  admin: { email: "admin@test.com", password: "AdminPass123" },
  buyer: { email: "buyer@test.com", password: "Password123" },
  pendingSeller: { email: "pending@test.com", password: "Password123" },
  approvedSeller: { email: "seller@test.com", password: "Password123" },
};
```

---

## CI/CD Integration

```yaml
# .github/workflows/test.yml
name: Client Tests

on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run test:unit
      - run: npm run test:coverage

  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run build
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
        env:
          PLAYWRIGHT_BASE_URL: http://localhost:3000
```

---

## Acceptance Criteria

| Test Type | Coverage Target | Critical Paths |
|-----------|----------------|----------------|
| Unit | 80% lines, 80% functions | Utils, hooks, validations |
| Component | Key interactions | Forms, modals, cards |
| E2E | All critical flows | Auth, checkout, dashboards, search, AI |

### Critical Flows Must Pass

1. ✅ Buyer registration → dashboard
2. ✅ Seller registration → pending status
3. ✅ Login → session persists refresh
4. ✅ Browse listings → search/filter/sort/paginate
5. ✅ Buy Now → checkout → SSLCommerz redirect
6. ✅ Payment callbacks → order confirmed
7. ✅ Seller dashboard → create/edit listing
8. ✅ Admin dashboard → moderate listing
9. ✅ AI Assistant → chat response
10. ✅ Route refresh → no login redirect

---

## Related Documents

- [Frontend Architecture](01-frontend-architecture.md)
- [Components](04-components.md)
- [Auth & API Integration](06-auth-session-api-integration.md)
- [Deployment](08-deployment.md)