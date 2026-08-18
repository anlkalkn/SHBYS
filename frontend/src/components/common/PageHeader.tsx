'use client';

import type { ReactNode } from 'react';
import { Stack, Typography, Button } from '@mui/material';

interface Props {
  title: string;
  actionLabel?: string;
  actionIcon?: ReactNode;
  onAction?: () => void;
}

/** Standard page header: title on one side, a single primary action on the other. */
export default function PageHeader({ title, actionLabel, actionIcon, onAction }: Props) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ mb: 2, gap: 2, flexWrap: 'wrap' }}
    >
      <Typography variant="h4">{title}</Typography>
      {actionLabel && (
        <Button variant="contained" startIcon={actionIcon} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Stack>
  );
}
