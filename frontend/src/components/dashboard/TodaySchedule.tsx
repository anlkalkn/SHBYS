'use client';

import { Avatar, Box, Stack, Typography } from '@mui/material';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

export interface ScheduleItem {
  time: string;
  patient: string;
  reason: string;
  status: string; // key from the shared `status` i18n namespace
}

/** Compact appointment timeline for the doctor's day. */
export default function TodaySchedule({ items }: { items: ScheduleItem[] }) {
  return (
    <Stack spacing={0}>
      {items.map((it, i) => {
        const done = it.status === 'completed';
        return (
          <Stack
            key={i}
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{
              py: 1.25,
              px: 0.5,
              borderBottom: i < items.length - 1 ? '1px dashed' : 'none',
              borderColor: 'divider',
              opacity: done ? 0.65 : 1,
            }}
          >
            <Typography
              variant="body2"
              fontWeight={700}
              sx={{ minWidth: 52, color: done ? 'text.secondary' : 'primary.main' }}
            >
              <LtrText>{it.time}</LtrText>
            </Typography>
            <Avatar sx={{ width: 34, height: 34, fontSize: 14, bgcolor: done ? 'action.disabled' : 'primary.main' }}>
              {it.patient.charAt(0)}
            </Avatar>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {it.patient}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {it.reason}
              </Typography>
            </Box>
            <StatusChip status={it.status} />
          </Stack>
        );
      })}
    </Stack>
  );
}
