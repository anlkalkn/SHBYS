'use client';

import { Box, Stack, Typography, useTheme } from '@mui/material';

export interface WardRow {
  name: string;
  occupied: number;
  total: number;
}

interface Props {
  wards: WardRow[];
  /** Locale-aware number formatting for the "12/16" figures. */
  formatValue?: (n: number) => string;
}

/** Horizontal occupancy bars per ward, color-coded by load (green → amber → red). */
export default function WardOccupancy({ wards, formatValue }: Props) {
  const theme = useTheme();
  const fmt = formatValue ?? ((n: number) => String(n));

  const colorFor = (ratio: number) =>
    ratio >= 0.9
      ? theme.palette.error.main
      : ratio >= 0.75
        ? theme.palette.warning.main
        : theme.palette.success.main;

  return (
    <Stack spacing={2.25}>
      {wards.map((w, i) => {
        const ratio = w.total > 0 ? w.occupied / w.total : 0;
        const color = colorFor(ratio);
        return (
          <Box key={w.name}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
              <Typography variant="body2" fontWeight={600}>
                {w.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {fmt(w.occupied)}/{fmt(w.total)}
              </Typography>
            </Stack>
            <Box
              sx={{
                height: 10,
                borderRadius: 5,
                bgcolor: 'action.hover',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  height: '100%',
                  borderRadius: 5,
                  width: `${ratio * 100}%`,
                  bgcolor: color,
                  '@keyframes bar-grow': {
                    from: { width: 0 },
                  },
                  animation: 'bar-grow 900ms ease-out both',
                  animationDelay: `${i * 120}ms`,
                }}
              />
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
}
