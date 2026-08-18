import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Negotiates the locale (cookie → Accept-Language → default fa-AF) and rewrites to /[locale]/...
export default createMiddleware(routing);

export const config = {
  // Run on everything except API routes, static files, and Next internals.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
