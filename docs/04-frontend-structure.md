# 04 — Frontend Structure (Next.js + TypeScript + MUI)

## 1. Project layout

```
frontend/
├── package.json
├── next.config.mjs
├── tsconfig.json
└── src/
    ├── i18n/
    │   ├── routing.ts          locales = ['fa-AF','ps-AF','en-US'], default 'fa-AF'
    │   └── request.ts          next-intl request config (loads messages per request)
    ├── middleware.ts           next-intl locale negotiation + redirects
    ├── messages/
    │   ├── fa-AF.json          Dari   (default)
    │   ├── ps-AF.json          Pashto
    │   └── en-US.json          English
    ├── lib/
    │   ├── theme.ts            MUI theme factory (direction-aware, healthcare palette)
    │   ├── rtl-cache.ts        Emotion cache + stylis-plugin-rtl
    │   ├── direction.ts        locale → 'rtl' | 'ltr'
    │   ├── api/                typed fetch client, auth interceptor, react-query hooks
    │   └── auth/               token storage, useCurrentUser, permission guard
    ├── components/
    │   ├── layout/             AppShell, Sidebar, Topbar, LanguageSwitcher, UserMenu
    │   ├── common/             StatCard, DataTable, PageHeader, ConfirmDialog, EmptyState
    │   └── providers/          Providers (theme + RTL cache + react-query + intl)
    └── app/
        └── [locale]/
            ├── layout.tsx      sets <html dir lang>, wraps Providers
            ├── (auth)/login/page.tsx
            └── (app)/
                ├── layout.tsx          AppShell (sidebar + topbar)
                ├── dashboard/page.tsx
                ├── patients/           page.tsx · new/page.tsx · [id]/page.tsx
                ├── appointments/page.tsx
                ├── clinical/…  laboratory/…  radiology/…
                ├── pharmacy/…  admissions/…  billing/…  reports/…
                └── admin/(users|roles|audit)/page.tsx
```

## 2. Rendering strategy

- **Server Components** for first paint (dashboards, lists), reading messages on the server via
  `next-intl` so localized HTML ships immediately (good on slow connections).
- **Client Components** for interactive forms, tables with sorting/filtering, dialogs.
- Data fetching through a typed API client + **TanStack Query** (caching, retries, optimistic UI).

## 3. Theming & MUI

`lib/theme.ts` exports `createAppTheme(direction)`:
- Healthcare palette: calm teal/blue primary, green/amber/red status semantics, high contrast.
- Larger default control sizes (`size="large"`, comfortable spacing) for touch.
- Typography tuned for Arabic-script readability (line-height, font stack with a Dari/Pashto font
  such as Vazirmatn/Noto Naskh Arabic, falling back per locale).
- `direction` is set from the active locale; MUI components then mirror automatically.

## 4. Component hierarchy

```
RootLayout([locale])
└── Providers (RTLCacheProvider → ThemeProvider → QueryClientProvider → NextIntlClientProvider)
    └── AppShell
        ├── Topbar
        │   ├── LanguageSwitcher   ← visible on every page, instant switch
        │   ├── NotificationsButton
        │   └── UserMenu
        ├── Sidebar (role-filtered nav; collapses to a drawer on mobile)
        └── <main> {page}
            ├── PageHeader (title + primary action)
            └── page content (StatCard grid, DataTable, forms…)
```

## 5. State & data

| Concern | Choice |
|---|---|
| Server data | TanStack Query (per-module hooks: `usePatients`, `useDashboardKpis`…) |
| Auth/session | JWT in httpOnly cookie (preferred) or memory + refresh; `useCurrentUser()` |
| Locale/dir | next-intl + cookie; drives `<html lang dir>` and MUI theme |
| Forms | React Hook Form + Zod; error keys resolved through next-intl |
| Permissions | `<Can permission="lab.results.approve">` gate + nav filtering |

## 6. Accessibility

- Semantic landmarks, focus management on route change, visible focus rings.
- All interactive elements keyboard reachable; dialogs trap focus.
- Color is never the only signal (icon + text for statuses).
- Min 44×44px touch targets; respects `prefers-reduced-motion`.
- `aria-*` labels pulled from the same message catalogs (localized for screen readers).

## 7. Performance

- Route-level code splitting (App Router defaults), dynamic import for heavy widgets (charts).
- Server-rendered lists; client hydration only where needed.
- Image/asset optimization via `next/image`; fonts self-hosted per script.
