'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { getDirection } from '@/lib/direction';
import { createEmotionCache } from '@/lib/rtl-cache';
import { createAppTheme } from '@/lib/theme';
import { AuthProvider } from '@/lib/demo/auth';

interface Props {
  locale: string;
  messages: AbstractIntlMessages;
  timeZone?: string;
  children: ReactNode;
}

/**
 * Composes every client-side provider. Direction is derived from `locale`, so a single
 * locale change cascades to: Emotion RTL/LTR cache, MUI theme direction, and message catalog —
 * the whole UI mirrors instantly with no reload.
 */
export default function Providers({ locale, messages, timeZone = 'Asia/Kabul', children }: Props) {
  const direction = getDirection(locale);

  const cache = useMemo(() => createEmotionCache(direction), [direction]);
  const theme = useMemo(() => createAppTheme(direction), [direction]);
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } })
  );

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
          <NextIntlClientProvider locale={locale} messages={messages} timeZone={timeZone}>
            <AuthProvider>{children}</AuthProvider>
          </NextIntlClientProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}
