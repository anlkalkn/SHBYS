import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const locales = ['fa-AF', 'ps-AF', 'en-US'] as const;
export type AppLocale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: 'fa-AF', // Dari is the default language
  localePrefix: 'always', // every route is under /[locale]/...
});

// Locale-aware navigation primitives used throughout the app.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
