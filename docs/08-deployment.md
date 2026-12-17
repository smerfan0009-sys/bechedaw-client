# Bechedaw Client - Deployment Guide

## Purpose

Documents Vercel deployment, environment variables, build process, and production verification for the Bechedaw.com client.

---

## Deployment Platform: Vercel

### Why Vercel?
- Native Next.js support
- Automatic preview deployments
- Edge functions for rewrites
- Global CDN
- Zero-config SSL

---

## Vercel Project Setup

### Repository Configuration

| Setting | Value |
|---------|-------|
| Framework Preset | Next.js |
| Root Directory | `bechedaw-client` |
| Build Command | `npm run build` |
| Output Directory | `.next` |
| Install Command | `npm ci` |
| Dev Command | `npm run dev` |

### Environment Variables (Production)

```bash
# Application
NEXT_PUBLIC_APP_URL=https://bechedaw.com
NEXT_PUBLIC_SERVER_URL=https://api.bechedaw.com
NEXT_PUBLIC_API_URL=https://api.bechedaw.com/api

# BetterAuth
NEXT_PUBLIC_BETTER_AUTH_URL=https://api.bechedaw.com
```

### Environment Variables (Preview/Development)

```bash
NEXT_PUBLIC_APP_URL=https://bechedaw-git-main-username.vercel.app
NEXT_PUBLIC_SERVER_URL=https://api-staging.bechedaw.com
NEXT_PUBLIC_API_URL=https://api-staging.bechedaw.com/api
NEXT_PUBLIC_BETTER_AUTH_URL=https://api-staging.bechedaw.com
```

---

## Vercel Configuration

### vercel.json

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://api.bechedaw.com/api/:path*"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    },
    {
      "source": "/_next/static/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/images/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=86400" }
      ]
    }
  ],
  "crons": [
    {
      "path": "/api/cron/reservation-expiry",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

### Next.js Config for Production

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  // Image optimization
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ibb.co" },
      { protocol: "https", hostname: "*.imgbb.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google OAuth avatars
    ],
    formats: ["image/avif", "image/webp"],
  },
  
  // Rewrites handled by vercel.json in production
  // Kept for local development
  async rewrites() {
    if (process.env.NODE_ENV === "development") {
      return [
        {
          source: "/api/:path*",
          destination: `${process.env.NEXT_PUBLIC_SERVER_URL}/api/:path*`,
        },
      ];
    }
    return [];
  },
  
  // Experimental features
  experimental: {
    optimizePackageImports: ["lucide-react", "@radix-ui/react-icons"],
  },
  
  // Security headers (supplement vercel.json)
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-DNS-Prefetch-Control", "value": "on" },
          { key: "X-Download-Options", "value": "noopen" },
          { key: "X-Permitted-Cross-Domain-Policies", "value": "none" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

---

## Build Process

### Local Build Test

```bash
# Install dependencies
npm ci

# Run type check
npm run type-check

# Run linting
npm run lint

# Run tests
npm run test:unit

# Build for production
npm run build

# Preview production build locally
npm run start
```

### Build Output

```
.next/
├── static/              # Static assets (hashed)
├── server/              # Server components
├── cache/               # Build cache
├── required-server-files.json
└── build-manifest.json
```

### Bundle Analysis

```bash
# Analyze bundle size
npm run build:analyze
# Opens http://localhost:8888 with bundle visualization
```

---

## Domain Configuration

### Primary Domain: `bechedaw.com`

1. Add domain in Vercel project settings
2. Configure DNS:
   - Type: CNAME
   - Name: @ (or www)
   - Value: `cname.vercel-dns.com`
3. Vercel provisions SSL automatically

### Subdomain: `api.bechedaw.com` (Server)

- Separate deployment (Express server)
- Configure DNS A record to server IP
- SSL via Let's Encrypt or load balancer

---

## Pre-Deployment Checklist

### Code Quality

- [ ] TypeScript compiles without errors (`npm run type-check`)
- [ ] ESLint passes (`npm run lint`)
- [ ] Prettier formatted (`npm run format:check`)
- [ ] Unit tests pass (`npm run test:unit`)
- [ ] Coverage thresholds met
- [ ] No console.log in production code

### Functionality

- [ ] All routes accessible
- [ ] Authentication works (login, register, logout)
- [ ] Session persists on refresh
- [ ] API calls work (rewrites to server)
- [ ] Images load (ImgBB domains configured)
- [ ] AI Assistant responds
- [ ] Payment redirect works
- [ ] Dashboard role access enforced

### Performance

- [ ] Lighthouse score > 90
- [ ] Core Web Vitals pass
- [ ] Bundle size reasonable (< 500KB JS)
- [ ] Images optimized (WebP/AVIF)

### Security

- [ ] CSP headers configured
- [ ] No secrets in client bundle
- [ ] Environment variables set in Vercel
- [ ] HTTPS enforced
- [ ] CORS configured on server

---

## Deployment Steps

### 1. Connect Repository

```bash
# Via Vercel CLI
vercel link

# Or via Vercel Dashboard
# Import Git Repository → Select bechedaw-client
```

### 2. Configure Environment Variables

In Vercel Dashboard → Settings → Environment Variables:

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_APP_URL` | `https://bechedaw.com` | Production |
| `NEXT_PUBLIC_SERVER_URL` | `https://api.bechedaw.com` | Production |
| `NEXT_PUBLIC_API_URL` | `https://api.bechedaw.com/api` | Production |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | `https://api.bechedaw.com` | Production |

Repeat for Preview/Development environments with staging URLs.

### 3. Deploy

```bash
# Production deployment
vercel --prod

# Or push to main branch (auto-deploy)
git push origin main
```

### 4. Verify Deployment

```bash
# Check health
curl https://bechedaw.com/api/health

# Check rewrites work
curl https://bechedaw.com/api/listings/featured

# Check SSL
curl -I https://bechedaw.com
```

---

## Post-Deployment Verification

### Automated Checks

```bash
# Run Lighthouse CI
npm run lighthouse

# Run Playwright against production
PLAYWRIGHT_BASE_URL=https://bechedaw.com npm run test:e2e
```

### Manual Verification Checklist

| Feature | Test | Expected |
|---------|------|----------|
| Homepage | Load `/` | All sections render |
| Listings | Load `/listings` | Grid with filters |
| Search | Type in search | Results update |
| Filter | Select category | URL updates, results filter |
| Pagination | Click page 2 | Page 2 loads |
| Listing Detail | Click listing | Full details shown |
| Login | `/login` → submit | Redirects to dashboard |
| Register (Buy) | `/register` → Buy | Dashboard access |
| Register (Sell) | `/register` → Sell | Pending status shown |
| Refresh Dashboard | F5 on `/dashboard/user` | Stays logged in |
| Logout | Click logout | Redirects to home |
| Admin Access | Login admin → `/dashboard/admin` | Shows stats |
| Seller Access | Login seller → `/dashboard/seller` | Shows listings |
| Pending Seller | Login pending → `/dashboard/seller` | Status page |
| Checkout | Buy Now → checkout | Shipping form |
| Payment | Checkout → SSLCommerz | Redirects to sandbox |
| AI Assistant | Click chat → message | Response received |
| 404 | `/nonexistent` | Custom 404 page |
| Unauthorized | Buyer → `/dashboard/admin` | Unauthorized page |

---

## Rollback Procedure

### Vercel Rollback

```bash
# List deployments
vercel ls

# Rollback to previous
vercel rollback [deployment-url]

# Or in Dashboard: Deployments → ... → Promote to Production
```

### Emergency Rollback

1. Go to Vercel Dashboard → Deployments
2. Find last working deployment
3. Click "..." → "Promote to Production"
4. DNS propagates in ~1 minute

---

## Monitoring

### Vercel Analytics

Enable in Vercel Dashboard → Analytics:
- Page views
- Core Web Vitals
- Geographic data
- Device breakdown

### Error Tracking (Sentry)

```typescript
// src/app/layout.tsx (client component)
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  replaysSampleRate: 0.1,
});
```

### Uptime Monitoring

- Vercel provides basic uptime
- Add external: UptimeRobot, Pingdom, or Better Uptime
- Alert on: 5xx errors, slow responses, SSL expiry

---

## Performance Optimization

### Caching Strategy

| Asset | Cache-Control |
|-------|---------------|
| Static JS/CSS | `public, max-age=31536000, immutable` |
| Images | `public, max-age=86400` |
| HTML | `no-cache, must-revalidate` |
| API Responses | Set by server |

### Image Optimization

```typescript
// next.config.ts
images: {
  formats: ["image/avif", "image/webp"],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
}
```

### Font Optimization

```typescript
// src/app/layout.tsx
import { Inter } from "next/font/google";

const inter = Inter({ 
  subsets: ["latin"], 
  display: "swap",
  variable: "--font-inter",
  preload: true,
});
```

---

## Related Documents

- [Frontend Architecture](01-frontend-architecture.md)
- [Testing](07-testing.md)
- [Server Deployment](../bechedaw-server/docs/10-deployment.md)
- [Auth & API Integration](06-auth-session-api-integration.md)