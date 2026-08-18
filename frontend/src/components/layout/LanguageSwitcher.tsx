'use client';

import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import TranslateIcon from '@mui/icons-material/Translate';
import CheckIcon from '@mui/icons-material/Check';
import { usePathname, useRouter } from '@/i18n/routing';
import { locales } from '@/i18n/routing';

const LABELS: Record<string, string> = {
  'fa-AF': 'دری',
  'ps-AF': 'پښتو',
  'en-US': 'English',
};

/**
 * Visible on every page (in the Topbar). Switching the locale swaps the URL's locale segment,
 * which re-renders the root layout with a new dir/lang, Emotion cache, theme and messages —
 * instantly, with no full reload and no re-login.
 */
export default function LanguageSwitcher() {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  const choose = (next: string) => {
    setAnchor(null);
    if (next === locale) return;
    startTransition(() => {
      // Keep the user on the same page, just change the locale segment.
      router.replace(pathname, { locale: next });
    });
  };

  return (
    <>
      <Button
        color="inherit"
        startIcon={<TranslateIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
        disabled={isPending}
        aria-label={t('language')}
      >
        {LABELS[locale] ?? locale}
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {locales.map((l) => (
          <MenuItem key={l} selected={l === locale} onClick={() => choose(l)}>
            {l === locale && (
              <ListItemIcon>
                <CheckIcon fontSize="small" />
              </ListItemIcon>
            )}
            <ListItemText inset={l !== locale}>{LABELS[l]}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
