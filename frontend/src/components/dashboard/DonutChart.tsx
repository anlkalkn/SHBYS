'use client';

import { Box, Stack, Typography, useTheme } from '@mui/material';

export interface DonutSegment {
  value: number;
  color: string; // theme palette key path resolved by caller (hex)
  label: string;
}

interface Props {
  segments: DonutSegment[];
  /** Big number shown in the middle (e.g. completion %). */
  centerValue: string;
  centerCaption: string;
  size?: number;
}

/**
 * Dependency-free animated donut chart. The SVG is always LTR (pure geometry);
 * the legend below follows the document direction.
 */
export default function DonutChart({ segments, centerValue, centerCaption, size = 190 }: Props) {
  const theme = useTheme();
  const total = Math.max(
    segments.reduce((s, x) => s + x.value, 0),
    1
  );
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = 2; // degrees of breathing room between segments

  let acc = 0; // running angle offset

  return (
    <Stack alignItems="center" spacing={2}>
      <Box sx={{ position: 'relative', width: size, height: size }} dir="ltr">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={theme.palette.action.hover}
            strokeWidth={stroke}
          />
          {segments.map((seg, i) => {
            const frac = seg.value / total;
            const dash = Math.max(frac * 360 - gap, 0) * (c / 360);
            const rotation = acc * (360 / total) - 90;
            acc += seg.value;
            return (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${dash} ${c - dash}`}
                transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
                style={{
                  animation: `donut-reveal-${i} 900ms ease-out both`,
                  animationDelay: `${i * 150}ms`,
                }}
              />
            );
          })}
          <style>
            {segments
              .map(
                (_, i) => `@keyframes donut-reveal-${i} {
                  from { stroke-dasharray: 0 ${c}; opacity: 0; }
                  to { opacity: 1; }
                }`
              )
              .join('\n')}
          </style>
        </svg>
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight={800} lineHeight={1}>
              {centerValue}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {centerCaption}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap justifyContent="center">
        {segments.map((seg, i) => (
          <Stack key={i} direction="row" alignItems="center" spacing={0.75}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: seg.color }} />
            <Typography variant="body2" color="text.secondary">
              {seg.label}
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              {seg.value}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
