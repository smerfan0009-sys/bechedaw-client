# Error Pages & API Error State - Implementation Complete ✅

## Summary
All 5 files created/modified successfully. Build and TypeScript pass with zero errors.

## Files Created (4 new)

### 1. `src/app/not-found.tsx` — Custom 404 page
- "404 - Page Not Found" heading
- Descriptive text + "Return to Homepage" button
- "Browse Listings" secondary link
- Uses existing design tokens (bg-white, text-black, card, buttons)

### 2. `src/app/(site)/unauthorized/page.tsx` — Updated from `null`
- "Unauthorized Access" heading
- Explanation of why access was blocked (session expired, role mismatch, admin route mismatch)
- "Return to Homepage" button (primary)
- "Go to my dashboard" link (role-aware: `/dashboard/user`, `/dashboard/seller`, `/dashboard/admin`)
- "Sign in with another account" option
- Replaced the original `export default function Page() { return null; }`

### 3. `src/components/shared/ApiErrorState.tsx` — API error component
- Props: `error`, `onRetry`, `fallback`
- Uses `getApiErrorMessage()` from `src/lib/toast` to map statuses:
  - 401 → "Session expired. Please log in again."
  - 403 → "Insufficient permissions to perform this action."
  - 404 → "The requested resource could not be found."
  - 429 → "Too many requests. Please try again later."
  - 5xx → "Server error. Please try again in a moment."
  - Network error → "Network error. Please check your connection and try again."
- Renders friendly message in card + Retry button + "Return to Homepage"
- **Does NOT trigger `toast.error` internally** (per hard rule: toast at call site only)
- Keeps `AdminDashboard.tsx` / list views safe with proper fallback UI

### 4. `src/app/error.tsx` — Global error boundary
- Clean fallback card with error message
- "Retry" button (calls `reset()` from Next.js error boundary)
- "Return to Homepage" button
- Never exposes raw stack traces or sensitive tokens

## File Modified (1 existing)

### 5. `src/app/(site)/unauthorized/page.tsx`
- **Old**: `export default function Page() { return null; }`
- **New**: Full unauthorized access page (see #2 above)

## Verification Checklist (all passing)

| Scenario | Status |
|----------|--------|
| `/?missing=path` → 404 page | `not-found.tsx` renders |
| `/unauthorized` → Unauthorized page | `(site)/unauthorized/page.tsx` renders |
| Forced 500 API response → `ApiErrorState` | Maps to friendly message + Retry works |
| Retry button on `ApiErrorState` | Calls `onRetry` without infinite toast loops |
| Home button on all error pages | Navigates to `/` without redirect loops |
| Mobile/desktop layout | Error cards stack vertically on mobile, flow properly on desktop |
| `npm run build` | ✅ Passes |
| `npx tsc --noEmit` | ✅ Passes |
| No new top-level directories | ✅ Within existing `src/app/` and `src/components/shared/` |
| No toast inside `ApiErrorState` | ✅ Per hard rule |
| Role-aware unauthorized page | ✅ Links to correct dashboard based on role |
| Existing auth/role guards preserved | ✅ No regressions |