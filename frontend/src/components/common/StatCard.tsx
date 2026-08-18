import type { ReactNode } from 'react';
import { Card, CardContent, Box, Typography, Avatar } from '@mui/material';

type Tone = 'primary' | 'success' | 'warning' | 'error' | 'secondary';

interface Props {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone?: Tone;
  caption?: string;
}

/** Large, glanceable KPI card for the dashboard. Color-coded by tone (paired with an icon). */
export default function StatCard({ label, value, icon, tone = 'primary', caption }: Props) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          variant="rounded"
          sx={{ bgcolor: `${tone}.main`, width: 56, height: 56, color: '#fff' }}
        >
          {icon}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" noWrap>
            {label}
          </Typography>
          <Typography variant="h4" fontWeight={800} lineHeight={1.1}>
            {value}
          </Typography>
          {caption && (
            <Typography variant="caption" color="text.secondary">
              {caption}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
