# Bechedaw Client: Folder Structure

Stack: Next.js (App Router), TypeScript, Tailwind CSS, ShadCN UI, Motion, BetterAuth client.
Read `docs/requirements.md` first.

```
bechedaw-client/
├── .agents/skills/frontend-design/
├── docs/
│   ├── requirements.md
│   ├── FOLDER_STRUCTURE.md
│   └── API.md                        # copy from the server repo
├── public/                           # logo.svg, images/
├── app/
│   ├── (site)/                       # Navbar + Footer layout
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Home
│   │   ├── listings/page.tsx
│   │   ├── listings/[id]/page.tsx
│   │   ├── categories/page.tsx
│   │   ├── categories/[id]/page.tsx
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── terms/page.tsx
│   │   ├── become-seller/page.tsx
│   │   ├── checkout/[listingId]/page.tsx
│   │   ├── payment/{success,fail,cancel}/page.tsx
│   │   └── unauthorized/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx                # server-side session check
│   │   ├── page.tsx                  # redirect by role
│   │   ├── user/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── orders/page.tsx
│   │   │   ├── orders/[id]/page.tsx
│   │   │   ├── wishlist/page.tsx
│   │   │   ├── reviews/page.tsx
│   │   │   ├── payments/page.tsx
│   │   │   ├── become-seller/page.tsx
│   │   │   └── profile/page.tsx
│   │   ├── seller/
│   │   │   ├── layout.tsx            # not approved: show status screen
│   │   │   ├── page.tsx
│   │   │   ├── listings/page.tsx
│   │   │   ├── listings/create/page.tsx
│   │   │   ├── listings/[id]/edit/page.tsx
│   │   │   ├── sales/page.tsx
│   │   │   ├── purchases/page.tsx
│   │   │   ├── purchases/[id]/page.tsx
│   │   │   ├── wishlist/page.tsx
│   │   │   ├── payments/page.tsx
│   │   │   └── profile/page.tsx
│   │   └── admin/
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── users/page.tsx
│   │       ├── users/[id]/page.tsx
│   │       ├── sellers/page.tsx
│   │       ├── sellers/[id]/page.tsx
│   │       ├── listings/page.tsx
│   │       ├── categories/page.tsx
│   │       ├── orders/page.tsx
│   │       ├── orders/[id]/page.tsx
│   │       ├── transactions/page.tsx
│   │       └── reviews/page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   ├── loading.tsx
│   ├── error.tsx
│   └── not-found.tsx
├── components/
│   ├── ui/                           # ShadCN
│   ├── site/                         # navbar, footer, logo, search-bar, mobile-menu, user-menu
│   ├── home/                         # hero, featured-listings, how-it-works, popular-categories,
│   │                                 # why-choose, testimonials, cta
│   ├── listing/                      # listing-card, card-skeleton, grid, filters, sort-select,
│   │                                 # pagination, image-gallery, condition-badge
│   ├── auth/                         # login-form, register-form
│   ├── checkout/                     # shipping-form
│   ├── dashboard/                    # shell, sidebar, header, notification-bell, stat-card, charts,
│   │                                 # data-table, order-list, order-timeline, review-form,
│   │                                 # listing-form, profile-form, seller-application-form
│   ├── chat/                         # chat-widget, chat-messages
│   └── shared/                       # empty-state, error-state, confirm-dialog, status-badge
├── lib/                              # api.ts, auth-client.ts, session.ts, validations.ts,
│                                     # constants.ts, utils.ts
├── types/index.ts
├── next.config.ts                    # rewrite /api/* to the server
├── .env.example
├── AGENTS.md
└── README.md
```

## Route access

| Route | Who |
|---|---|
| Home, listings, categories, about, contact, terms, become-seller (info) | Everyone |
| `/checkout/*` | Logged in, not admin |
| `/dashboard/user/*` | Buyers, and sellers who are not approved yet |
| `/dashboard/seller/*` | Approved sellers. Pending and rejected sellers see the status screen |
| `/dashboard/admin/*` | Admin |

## Rules
- Check the session on the server in dashboard layouts, so refreshing a private route never bounces to login.
- Route guards are for user experience only. The server enforces permissions.
- Keep browse filters, sort and page in the URL query.
- Seller purchases and wishlist reuse the buyer components.
- Every data view has loading, empty and error states.
