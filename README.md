# Nexion Mobile (CRM + PO)

Separate Expo React Native app for **Login**, **CRM**, and **Purchase Orders**, with a Zoho-inspired mobile UI (module tiles, soft surfaces, status chips, segmented CRM tabs).

Uses the same .NET API as [envoy-crmpo](https://github.com/RAhulJHA1/envoy-crmpo).

## Stack

- Expo SDK 57 + Expo Router
- TypeScript
- TanStack Query
- Secure Store (tokens)

## Screens

| Area | What you get |
|------|----------------|
| Login | Email/password against `/auth/login` |
| Home | Module tiles + dashboard glance + upcoming tasks |
| CRM | Overview KPIs, customers list/detail, leads list/detail |
| PO | Dashboard stats, order list/detail with line items |
| More | Profile + module access + sign out |

## Setup

```bash
cd envoy-crmpo-mobile
npm install
cp .env.example .env
```

Point the API at your local or staging hub:

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api
```

Android emulator → host machine API: use `http://10.0.2.2:5000/api`  
Physical device → use your LAN IP, e.g. `http://192.168.1.10:5000/api`

Start the API from `envoy-crmpo` (`npm run api`), then:

```bash
npm start
```

Press `a` / `i` / `w` for Android, iOS, or web.

## Repo relationship

| Repo | Role |
|------|------|
| `envoy-crmpo` | Web ERP + .NET API (source of truth) |
| `envoy-crmpo-mobile` | Mobile client (this repo) |

Do not put mobile source inside the web monorepo. Keep API contracts aligned with `src/lib/api.ts` in the web app.
