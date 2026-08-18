import { getRequestConfig } from 'next-intl/server';
import { routing, type AppLocale } from './routing';

// Loads the correct message catalog for the active locale on every request (server side).
export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as AppLocale)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
