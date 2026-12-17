# Bechedaw Client Documentation

This directory contains all frontend architecture, design, and implementation documentation for the Bechedaw.com marketplace client.

## Documentation Index

| Document | Description |
|----------|-------------|
| [README.md](README.md) | This file - documentation index |
| [01-frontend-architecture.md](01-frontend-architecture.md) | Next.js App Router architecture, route groups, server components |
| [02-folder-structure.md](02-folder-structure.md) | Complete folder structure with explanations |
| [03-routes-navigation.md](03-routes-navigation.md) | All routes, navigation, and access control |
| [04-components.md](04-components.md) | Component catalog and responsibilities |
| [05-design-system.md](05-design-system.md) | Design tokens, colors, typography, visual identity |
| [06-auth-session-api-integration.md](06-auth-session-api-integration.md) | BetterAuth client, session handling, API client |
| [07-testing.md](07-testing.md) | Client testing strategy (unit + E2E) |
| [08-deployment.md](08-deployment.md) | Vercel deployment, environment variables |

## Quick Reference

### Technology Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN UI
- **Animation**: Motion / Framer Motion
- **Auth Client**: BetterAuth Client
- **Validation**: Zod
- **Forms**: React Hook Form + Zod
- **State**: React Query / SWR (planned)
- **Testing**: Vitest + Playwright

### Route Groups
```
app/
├── (site)/           # Public pages with Navbar + Footer
├── (auth)/           # Auth pages (login, register)
└── dashboard/        # Protected dashboards (server session check)
```

### Dashboards
| Dashboard | Route | Access |
|-----------|-------|--------|
| User (Buyer) | `/dashboard/user/*` | Buyers + Pending/Rejected Sellers |
| Seller | `/dashboard/seller/*` | Approved Sellers only |
| Admin | `/dashboard/admin/*` | Admins only |

### Key Features
- Server-side session checks in dashboard layouts
- Next.js rewrites `/api/*` → Express server
- Role-based UI rendering
- Responsive design (mobile, tablet, desktop)
- AI Assistant chat widget (floating)
- Skeleton loaders and error states

## Getting Started (Development)

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Run development server
npm run dev

# Run tests
npm test
npm run test:e2e

# Build for production
npm run build
```

## Environment Variables

See [.env.example](../.env.example) for all required variables.

### Required for Development
- `NEXT_PUBLIC_SERVER_URL` - Express server URL (e.g., http://localhost:4000)
- `NEXT_PUBLIC_API_URL` - API base URL (e.g., http://localhost:4000/api)
- `NEXT_PUBLIC_BETTER_AUTH_URL` - BetterAuth server URL

## Repository Structure

```
bechedaw-client/
├── public/                 # Static assets
├── src/
│   ├── app/                # Next.js App Router pages
│   ├── components/         # React components
│   ├── lib/                # Utilities, API client, auth
│   ├── hooks/              # Custom React hooks
│   ├── types/              # TypeScript types
│   └── styles/             # Global styles
├── tests/                  # Unit and E2E tests
├── docs/                   # This documentation
└── package.json
```

## Related Documentation

- [Server Documentation](../bechedaw-server/docs/README.md)
- [Project Requirements](../requirements.md)
- [API Specification](../bechedaw-server/docs/api/openapi.yaml)

## What to Submit

- Admin Email: **TODO** (e.g., admin@bechedaw.com)
- Admin Password: **TODO**
- Live Site Link: **TODO** (e.g., https://bechedaw.com)
- GitHub Repository (Server): **TODO** (e.g., https://github.com/username/bechedaw-server)
- GitHub Repository (Client): **TODO** (e.g., https://github.com/username/bechedaw-client)

## Test Credentials (Placeholders)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bechedaw.com | **TODO** |
| Seller | seller@bechedaw.com | **TODO** |
| User | user@bechedaw.com | **TODO** |

## Key npm Packages

- `next` - React framework
- `react`, `react-dom` - React
- `better-auth` - Auth client
- `@radix-ui/*` - UI primitives (via ShadCN)
- `lucide-react` - Icons
- `framer-motion` - Animation
- `tailwindcss` - Styling
- `zod` - Validation
- `react-hook-form` - Forms
- `@hookform/resolvers` - Zod resolver
- `swr` - Data fetching
- `sonner` - Toasts
- `date-fns` - Date formatting
- `recharts` - Charts
- `vitest` - Unit testing
- `@testing-library/react` - Component testing
- `playwright` - E2E testing
- `tailwindcss` - Styling
- `postcss` - CSS processing
- `husky` - Git hooks