export type Direction = 'rtl' | 'ltr';

// Dari and Pashto are RTL; English is LTR.
const RTL_LOCALES = new Set(['fa-AF', 'ps-AF']);

export const getDirection = (locale: string): Direction =>
  RTL_LOCALES.has(locale) ? 'rtl' : 'ltr';

export const isRtl = (locale: string): boolean => RTL_LOCALES.has(locale);
