import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';
import type { Direction } from './direction';

// Emotion cache whose stylis plugins mirror all logical CSS when direction is RTL.
// Swapping this cache (with the theme) is what makes the whole UI flip instantly.
export const createEmotionCache = (direction: Direction) =>
  createCache({
    key: direction === 'rtl' ? 'mui-rtl' : 'mui-ltr',
    stylisPlugins: direction === 'rtl' ? [prefixer, rtlPlugin] : [prefixer],
    prepend: true,
  });
