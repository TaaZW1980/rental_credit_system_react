# Rental Credit Tracker — frontend

Single-page application (React, Create React App) for the [Real Estate Rental Credit Tracking System](../README.md). It provides landlord, tenant, and admin dashboards: agreements, consent with signature, reports, credit view, disputes, invitations, and profiles.

---

## Stack

| Piece | Technology |
|-------|------------|
| UI | React 19, React Router 6 |
| Build | Create React App (`react-scripts`) |
| HTTP | `fetch` via shared client with JWT storage (`localStorage`) |
| Extra | `react-signature-canvas` (consent), `react-to-print` (agreements) |

---

## Project layout

```
frontend/
├── public/
│   └── brand-logo.png       # Brand image (replace to retheme)
├── src/
│   ├── app/                 # AppProviders, AppRoutes
│   ├── modules/
│   │   ├── auth/            # Login, register, home redirect, RoleRoute
│   │   ├── landlord/        # Dashboard, agreements, reports, disputes, invites, search, profile
│   │   ├── tenant/          # Dashboard, agreements, consent, credit, reports, disputes, profile
│   │   └── admin/           # Admin dashboard (stats, users, dispute queue)
│   ├── shared/
│   │   ├── api/             # client.js, services.js
│   │   ├── constants/       # routes.js, domain labels
│   │   ├── layout/          # AppShell, MainNav
│   │   └── components/      # Shared UI (tables, stats, modals, print)
│   ├── backend_config.js    # API base URL — edit for your environment
│   ├── index.css            # Global theme (brand colors)
│   └── index.js
└── package.json
```

---

## API configuration

All requests go to **`API_BASE_URL`** in **`src/backend_config.js`** (no trailing slash):

```js
export const API_BASE_URL = "http://127.0.0.1:8000";
```

Point this at your Django API. The backend must allow your SPA origin in **`CORS_ALLOWED_ORIGINS`**.

---

## Scripts

```bash
npm install          # dependencies
npm start            # dev server — http://localhost:3000
npm run build        # production bundle → build/
npm test             # interactive tests (CRA / Jest)
```

Production builds set **`CI=true`** in many pipelines; this project treats ESLint warnings as errors in that mode, so fix lint before CI or adjust CI env as needed.

---

## Auth and routing

- **JWT** access/refresh tokens are stored in `localStorage` and attached by **`src/shared/api/client.js`**.
- **Login** and **register** are full-page routes (no main app chrome); other routes use **`AppShell`** (header + nav).
- **`RoleRoute`** restricts landlord / tenant / admin areas to the correct role.

---

## Branding

Theme variables live in **`src/index.css`** (navy / green / grey). The header and auth screens use **`public/brand-logo.png`**. Replace that file to update the logo without code changes.

---

## Full documentation

- **Architecture, API, scoring, invitations**: [`../README.md`](../README.md)  
- **Django backend**: [`../backend/README.md`](../backend/README.md)  
- **CRA reference**: [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started)

---

## Create React App (reference)

This app was bootstrapped with Create React App. For advanced topics (code splitting, PWA, deployment), see the [CRA documentation](https://facebook.github.io/create-react-app/docs/getting-started).
