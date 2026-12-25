<div align="center">

# 🛍️ Bechedaw.com

### Community Buy & Sell Marketplace for Pre-Owned Goods

_Give good things a second life._

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Visit_Bechedaw-10b981?style=for-the-badge)](https://bechedaw-client-phi.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)

[Purpose](#-purpose) •
[Features](#-key-features) •
[Test Accounts](#-test-credentials) •
[Packages](#-npm-packages-used) •
[Setup](#-getting-started)

</div>

---

## 🎯 Purpose

Buying and selling used items through scattered social media groups is messy: listings get buried, sellers are hard to trust, and there is no record of past deals.

**Bechedaw** brings it into one place. People can discover pre-owned goods, list their own, pay securely and build a reputation through reviews. Seller approval and listing moderation help keep the community trustworthy.

## 🔗 Links

|                          | URL                                                |
| ------------------------ | -------------------------------------------------- |
| 🌐 **Live website**      | https://bechedaw-client-phi.vercel.app/            |
| ⚙️ **Live API**          | https://bechedaw-server-eosin-tau.vercel.app/      |
| 💻 **Client repository** | https://github.com/smerfan0009-sys/bechedaw-client |
| 🗄️ **Server repository** | https://github.com/smerfan0009-sys/bechedaw-server |

## 🔐 Test Credentials

Log in at **[/login](https://bechedaw-client-phi.vercel.app/login)**.

| Role          | Email                 | Password    | What you can explore                                  |
| ------------- | --------------------- | ----------- | ----------------------------------------------------- |
| 👑 **Admin**  | `admin0009@gmail.com` | `Admin@123` | Analytics, users, seller approval, moderation, orders |
| 🏪 **Seller** | `seller123@gmail.com` | `Sller123`  | Create listings, manage sales and payments            |
| 🛒 **Buyer**  | `buyer123@gmail.com`  | `Buyer123`  | Browse, wishlist, checkout, review                    |

> These are shared demo accounts. Please do not change their passwords or delete data.
>
> 💳 If the server runs Stripe in test mode, pay with card `4242 4242 4242 4242`, any future expiry date and any CVC.

## ✨ Key Features

### 🌍 Public marketplace

- Animated hero, featured listings and popular categories
- Search, category browsing, price filters, sorting and pagination
- Listing details with image gallery and item condition
- Light and dark themes, responsive on mobile and desktop

### 🔑 Accounts

- Email and password sign up and login, plus **Google sign-in**
- Buyer and seller registration with role-based dashboards
- Session-based access control enforced by the API

### 👥 Role-based dashboards

| 🛒 Buyer                  | 🏪 Seller                | 👑 Admin                         |
| ------------------------- | ------------------------ | -------------------------------- |
| Orders and order tracking | Create and edit listings | Analytics overview               |
| Wishlist                  | Listing status           | User ban and unban               |
| Reviews                   | Sales and order details  | Seller approval and suspension   |
| Payment history           | Payment history          | Listing moderation               |
| Profile                   | Purchases and wishlist   | Category management              |
| Become a seller           | Profile                  | Orders, transactions and reviews |

### 🚀 Extras

- 🤖 **AI shopping assistant** powered by Google Gemini
- 💳 **Stripe Checkout** with server-side payment verification
- 🔔 **Notifications**
- 🖼️ **Image uploads** through ImgBB
- 🛡️ Request validation with Zod and API rate limiting

## 📦 npm Packages Used

### Frontend

| Package                                     | Used for                           |
| ------------------------------------------- | ---------------------------------- |
| `next`, `react`, `react-dom`                | App Router framework and UI        |
| `better-auth`                               | Authentication client              |
| `@base-ui/react`, `shadcn`, `@shadcn/react` | Accessible UI components           |
| `class-variance-authority`, `cn`            | Component variants and class names |
| `motion`                                    | Animations                         |
| `lucide-react`                              | Icons                              |
| `recharts`                                  | Dashboard charts                   |
| `next-themes`                               | Light and dark mode                |
| `embla-carousel-react`                      | Carousels                          |
| `cmdk`                                      | Command menu                       |
| `react-day-picker`                          | Calendar                           |
| `input-otp`                                 | One-time code input                |
| `react-resizable-panels`                    | Resizable layouts                  |
| `shiki`                                     | Code highlighting                  |
| `tw-animate-css`                            | CSS animation utilities            |

<details>
<summary><b>Also declared, and dev dependencies</b></summary>

<br>

**Declared but not currently imported:** `date-fns`, `dotenv`, `sonner`

**Dev:** `typescript`, `tailwindcss`, `@tailwindcss/turbopack`, `babel-plugin-react-compiler`, `eslint`, `eslint-config-next`, `@types/node`, `@types/react`, `@types/react-dom`

</details>

### Backend

| Package                                     | Used for                    |
| ------------------------------------------- | --------------------------- |
| `express`                                   | REST API                    |
| `mongodb`                                   | Database driver             |
| `better-auth`, `@better-auth/mongo-adapter` | Authentication and sessions |
| `zod`                                       | Validation                  |
| `stripe`                                    | Payments                    |
| `multer`                                    | File upload handling        |
| `jose`                                      | Token verification          |
| `cors`                                      | Cross-origin requests       |
| `dotenv`                                    | Environment variables       |

<details>
<summary><b>Also declared, and dev dependencies</b></summary>

<br>

**Declared but not currently imported:** `sslcommerz-lts`

**Dev:** `typescript`, `tsx`, `nodemon`, `@types/cors`, `@types/express`, `@types/multer`, `@types/node`

</details>

## 🏗️ Architecture

```mermaid
flowchart LR
  U([👤 User]) --> C[Next.js Client<br/>Vercel]
  C -- "/api rewrites" --> S[Express API<br/>Vercel]
  S --> DB[(MongoDB)]
  S --> P[Stripe]
  S --> AI[Gemini]
  S --> I[ImgBB]
  S --> G[Google OAuth]
```

<details>
<summary><b>📁 Folder structure</b></summary>

```text
src/
├── app/            # Pages and layouts (public, auth, dashboard)
├── components/     # UI, home, listing, dashboard, assistant
├── hooks/          # Client state and data hooks
├── lib/            # API helper, auth client, utilities
├── styles/         # Global styles
└── types/          # Shared TypeScript types
```

</details>

## 🛠️ Getting Started

**Requirements:** Node.js 20.19 or newer, npm, and the [server](https://github.com/smerfan0009-sys/bechedaw-server) running locally.

```bash
git clone https://github.com/smerfan0009-sys/bechedaw-client.git
cd bechedaw-client
npm install
```

Create `.env.local`:

```dotenv
NEXT_PUBLIC_SERVER_URL=http://localhost:4000
NEXT_PUBLIC_AUTH_URL=http://localhost:3000
```

```bash
npm run dev
```

Open http://localhost:3000 🎉

> **Note:** `next.config.ts` rewrites `/api/*` to the live API. To send authentication requests to a local server, change the rewrite destinations to `http://localhost:4000`.

| Script          | Action                       |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Create a production build    |
| `npm run start` | Run the production build     |
| `npm run lint`  | Run ESLint                   |

---

<div align="center">

**Made with 💚 for a more sustainable community marketplace**

📧 hello@bechedaw.com

⭐ If you like this project, give it a star!

</div>
