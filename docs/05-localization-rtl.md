# 05 — Localization & RTL/LTR Strategy

This is a **critical, first-class** requirement. The user must feel the app was *originally*
built in their language.

## 1. Languages

| Locale  | Language | Script | Direction | Default |
|---------|----------|--------|-----------|---------|
| `fa-AF` | Dari     | Arabic | **RTL**   | ✅ yes  |
| `ps-AF` | Pashto   | Arabic | **RTL**   |         |
| `en-US` | English  | Latin  | LTR       |         |

## 2. Principles

1. **No hardcoded strings — ever.** Every label, menu, validation message, notification, report
   heading, empty state, tooltip, and `aria-label` comes from a message catalog.
2. **Centralized catalogs**, one JSON per locale, namespaced by module:
   `messages/{locale}.json` → `{ "common": {...}, "patients": {...}, "lab": {...} }`.
3. **Backend is language-neutral.** APIs return codes/keys (`errorCode`, status enums, lookup
   `Code`s). The frontend resolves them. Reference data does carry `NameEn/NameFa/NamePs` for
   data the user maintains (departments, tests, meds…).
4. **Direction follows locale automatically.** Switching language flips `dir`, mirrors layout,
   menus, tables, icons, and form alignment with **no page reload and no re-login**.

## 3. Tooling

- **next-intl** for catalogs, locale routing (`/[locale]/...`), and server+client message access.
- **MUI + Emotion** with `stylis-plugin-rtl` for automatic logical-property mirroring.
- **Logical CSS properties** everywhere (`margin-inline-start`, `padding-inline-end`, `inset-inline`)
  instead of physical `left/right`, so most styling is direction-agnostic by construction.

## 4. The instant, no-refresh switch

```
LanguageSwitcher (in Topbar, on every page)
  → set NEXT_LOCALE cookie
  → router.replace(pathname, { locale })     // App Router locale segment swap
  → RootLayout re-renders with new <html lang dir>
  → RTLCacheProvider swaps Emotion cache (rtl ⇄ ltr)
  → ThemeProvider rebuilds theme with new `direction`
  → next-intl provides the new message catalog
```

Because direction is derived from the active locale at the layout level, **one state change**
cascades to HTML direction, the Emotion cache, the MUI theme, and all visible text together —
no flash of wrong direction, no broken layout.

### Direction resolution

```ts
// lib/direction.ts
export const RTL_LOCALES = new Set(['fa-AF', 'ps-AF']);
export const getDirection = (locale: string): 'rtl' | 'ltr' =>
  RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';
```

### HTML element (server)

```tsx
// app/[locale]/layout.tsx
const dir = getDirection(locale);
return (
  <html lang={locale} dir={dir}>
    <body><Providers locale={locale} messages={messages}>{children}</Providers></body>
  </html>
);
```

### Emotion RTL cache (client)

```ts
// lib/rtl-cache.ts
import createCache from '@emotion/cache';
import rtlPlugin from 'stylis-plugin-rtl';
import { prefixer } from 'stylis';

export const createEmotionCache = (dir: 'rtl' | 'ltr') =>
  createCache({
    key: dir === 'rtl' ? 'mui-rtl' : 'mui-ltr',
    stylisPlugins: dir === 'rtl' ? [prefixer, rtlPlugin] : [prefixer],
  });
```

The `Providers` component picks the cache and theme `direction` from `locale`, so every MUI
component (Drawer side, Tabs indicator, Table alignment, Stepper, icons) mirrors automatically.

## 5. What mirrors, and how

| Element | RTL behavior | Implementation |
|---|---|---|
| Page text flow | Right-to-left | `<html dir>` + logical properties |
| Sidebar / Drawer | Anchored to the right | MUI reads theme `direction` |
| Tables | First column on the right, numbers stay LTR | MUI + `dir` on numeric cells |
| Form labels/inputs | Right-aligned, label-start = right | logical properties |
| Back/forward & chevron icons | Horizontally flipped | `sx={{ transform: dir==='rtl' ? 'scaleX(-1)' : 'none' }}` helper / `FlipIcon` |
| Progress/Stepper | Reverses direction | MUI |
| Charts | Axis orientation handled per locale | chart lib `rtl` option |
| **Numbers, MRN, phone, dates(latin)** | Stay **LTR** inside RTL text | wrap in `<bdi>` / `dir="ltr"` span |

> Rule of thumb: **layout mirrors; data-with-intrinsic-direction (digits, codes, Latin IDs) does
> not.** Wrap such tokens in `<bdi dir="ltr">` so an MRN like `KBL-2606-000147` always reads correctly.

## 6. Catalog structure (excerpt)

```jsonc
// messages/fa-AF.json
{
  "common": { "save": "ذخیره", "cancel": "لغو", "search": "جستجو", "loading": "در حال بارگذاری…" },
  "nav":    { "dashboard": "داشبورد", "patients": "مریضان", "appointments": "نوبت‌ها" },
  "patients": {
    "title": "مدیریت مریضان",
    "mrn": "شماره پرونده (MRN)",
    "register": "ثبت مریض جدید",
    "search.placeholder": "جستجو با MRN، تذکره، پاسپورت، شماره تماس یا نام"
  },
  "validation": { "required": "این فیلد الزامی است", "phone.invalid": "شماره تماس نامعتبر است" }
}
```

The same key set exists in `ps-AF.json` and `en-US.json`. A CI check fails the build if any
locale is missing a key present in another (catalog parity).

## 7. Calendar, numbers, dates

- Store UTC; **display** supports the **Hijri Shamsi (Jalali)** calendar for fa-AF/ps-AF and
  Gregorian for en-US via the formatting layer.
- Number formatting respects locale; an option lets a hospital choose Western (0-9) vs
  Eastern-Arabic (۰-۹) digits. IDs/MRNs always render in Latin digits for unambiguous lookup.

## 8. Translation governance

- Keys are the contract; translators edit JSON values only.
- New feature → add keys to **all three** catalogs in the same PR (parity check enforces it).
- Long-term: catalogs can be synced to a TMS (e.g. POEditor/Crowdin) without code changes.
