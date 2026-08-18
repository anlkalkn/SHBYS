'use client';

import { Alert } from '@mui/material';
import { useTranslations } from 'next-intl';

/** Makes it clear to the customer that the screen shows sample data (no DB yet). */
export default function DemoBanner() {
  const t = useTranslations('common');
  return (
    <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
      {t('demoNotice')}
    </Alert>
  );
}
