'use client';

import { Chip } from '@mui/material';
import { useTranslations } from 'next-intl';

type MuiColor = 'success' | 'warning' | 'error' | 'info' | 'default';

// Maps a status key (shared `status` namespace) to a semantic color.
const COLOR: Record<string, MuiColor> = {
  completed: 'success', approved: 'success', available: 'success', paid: 'success',
  normal: 'success', admitted: 'success', active: 'success', dispensed: 'success',
  booked: 'info', checkedIn: 'info', inProgress: 'info', collected: 'info', resulted: 'info',
  requested: 'info',
  pending: 'warning', partiallyPaid: 'warning', low: 'warning', cleaning: 'warning', high: 'warning',
  cancelled: 'error', noShow: 'error', critical: 'error', occupied: 'error',
};

export default function StatusChip({ status }: { status: string }) {
  const t = useTranslations('status');
  return <Chip size="small" color={COLOR[status] ?? 'default'} label={t(status)} variant="filled" />;
}
