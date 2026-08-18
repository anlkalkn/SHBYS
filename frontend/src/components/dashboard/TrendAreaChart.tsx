'use client';

import { Box, Stack, Typography, useTheme } from '@mui/material';

interface Point {
  label: string;
  value: number;
}

interface Props {
  points: Point[];
  height?: number;
  /** Formats axis/tooltip numbers per locale (e.g. Persian digits). */
  formatValue?: (n: number) => string;
}

/** Smooth SVG area chart (no dependencies). Geometry stays LTR; labels are localized. */
export default function TrendAreaChart({ points, height = 210, formatValue }: Props) {
  const theme = useTheme();
  const fmt = formatValue ?? ((n: number) => String(n));

  const W = 600;
  const H = 170;
  const PAD = 10;
  const max = Math.max(...points.map((p) => p.value));
  const min = Math.min(...points.map((p) => p.value));
  const span = Math.max(max - min, 1);

  const xy = points.map((p, i) => ({
    x: PAD + (i * (W - PAD * 2)) / Math.max(points.length - 1, 1),
    y: PAD + (H - PAD * 2) * (1 - (p.value - min * 0.9) / (max - min * 0.9 || 1)),
    ...p,
  }));

  // Catmull-Rom → cubic bezier for a gentle curve.
  const path = xy
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const p0 = xy[i - 1];
      const cp1x = p0.x + (p.x - p0.x) / 2;
      const cp2x = p0.x + (p.x - p0.x) / 2;
      return `C ${cp1x} ${p0.y} ${cp2x} ${p.y} ${p.x} ${p.y}`;
    })
    .join(' ');
  const area = `${path} L ${xy[xy.length - 1].x} ${H} L ${xy[0].x} ${H} Z`;

  const primary = theme.palette.primary.main;

  return (
    <Box dir="ltr" sx={{ width: '100%' }}>
      <Box
        component="svg"
        viewBox={`0 0 ${W} ${H}`}
        sx={{
          width: '100%',
          height: height - 40,
          display: 'block',
          '@keyframes chart-fade': {
            from: { opacity: 0, transform: 'translateY(8px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
          },
          animation: 'chart-fade 700ms ease-out both',
        }}
      >
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primary} stopOpacity={0.35} />
            <stop offset="100%" stopColor={primary} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        {/* horizontal gridlines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD}
            x2={W - PAD}
            y1={H * f}
            y2={H * f}
            stroke={theme.palette.divider}
            strokeDasharray="4 6"
          />
        ))}

        <path d={area} fill="url(#trend-fill)" />
        <path d={path} fill="none" stroke={primary} strokeWidth={3} strokeLinecap="round" />

        {xy.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={5} fill={theme.palette.background.paper} stroke={primary} strokeWidth={2.5} />
            <text
              x={p.x}
              y={p.y - 12}
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={theme.palette.text.primary}
            >
              {fmt(p.value)}
            </text>
          </g>
        ))}
      </Box>

      {/* Localized weekday labels — rendered as HTML so the font/locale rules apply. */}
      <Stack direction="row" sx={{ px: `${(PAD / W) * 100}%`, mt: 0.5 }}>
        {points.map((p, i) => (
          <Typography
            key={i}
            variant="caption"
            color="text.secondary"
            sx={{ flex: 1, textAlign: i === 0 ? 'left' : i === points.length - 1 ? 'right' : 'center' }}
          >
            {p.label}
          </Typography>
        ))}
      </Stack>
    </Box>
  );
}
