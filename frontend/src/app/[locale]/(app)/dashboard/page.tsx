'use client';

import { useMemo } from 'react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import {
  Box, Card, CardContent, CardHeader, Divider, Grid, Typography, useTheme,
} from '@mui/material';
import BedIcon from '@mui/icons-material/Hotel';
import EventIcon from '@mui/icons-material/Event';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import HotelIcon from '@mui/icons-material/Hotel';
import ScheduleIcon from '@mui/icons-material/Schedule';
import StatCard from '@/components/common/StatCard';
import DonutChart from '@/components/dashboard/DonutChart';
import TrendAreaChart from '@/components/dashboard/TrendAreaChart';
import WardOccupancy from '@/components/dashboard/WardOccupancy';
import TodaySchedule, { type ScheduleItem } from '@/components/dashboard/TodaySchedule';
import { useAuth } from '@/lib/demo/auth';

// In production these come from GET /api/dashboard/* (Dapper read path). Static for the demo.
const APPTS = { completed: 15, remaining: 7, noShow: 2 };
const INPATIENTS = 31;
const WEEKLY_VISITS = [168, 182, 205, 176, 221, 198, 248];
const WARDS = [
  { key: 'internal', occupied: 28, total: 34 },
  { key: 'surgery', occupied: 18, total: 24 },
  { key: 'pediatrics', occupied: 15, total: 22 },
  { key: 'maternity', occupied: 12, total: 16 },
  { key: 'icu', occupied: 11, total: 12 },
] as const;
const SCHEDULE: ScheduleItem[] = [
  { time: '09:00', patient: 'Ahmad Zahir', reason: 'Follow-up — hypertension', status: 'completed' },
  { time: '09:30', patient: 'Fatima Noor', reason: 'Anemia review', status: 'completed' },
  { time: '10:15', patient: 'Bilal Karimi', reason: 'Ear pain follow-up', status: 'completed' },
  { time: '11:00', patient: 'Omar Stanikzai', reason: 'Chest pain assessment', status: 'inProgress' },
  { time: '11:45', patient: 'Zahra Hosseini', reason: 'Diabetes check', status: 'booked' },
  { time: '13:30', patient: 'Karim Rahimi', reason: 'New consultation', status: 'booked' },
];

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const format = useFormatter();
  const theme = useTheme();
  const { user } = useAuth();

  const today = format.dateTime(new Date(), { dateStyle: 'full' });
  const fmtNum = (n: number) => format.number(n);

  const apptTotal = APPTS.completed + APPTS.remaining + APPTS.noShow;
  const donePct = format.number(APPTS.completed / apptTotal, {
    style: 'percent',
    maximumFractionDigits: 0,
  });

  // Last 7 days, labeled with localized short weekday names (today last).
  const trendPoints = useMemo(() => {
    const wd = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    return WEEKLY_VISITS.map((value, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (WEEKLY_VISITS.length - 1 - i));
      return { label: wd.format(d), value };
    });
  }, [locale]);

  return (
    <Box>
      {/* Hero greeting */}
      <Card
        sx={{
          mb: 3,
          color: 'common.white',
          border: 'none',
          background: `linear-gradient(120deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main} 70%, ${theme.palette.primary.light})`,
        }}
      >
        <CardContent sx={{ py: 3 }}>
          <Typography variant="h4" fontWeight={800}>
            {t('greeting', { name: user?.name ?? '' })}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, mt: 0.5 }}>
            {t('overview')}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.75, mt: 1 }}>
            {today}
          </Typography>
        </CardContent>
      </Card>

      {/* KPI row */}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          mb: 3,
          gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
        }}
      >
        <StatCard label={t('kpi.inpatients')} value={fmtNum(INPATIENTS)} icon={<BedIcon />} tone="secondary" />
        <StatCard label={t('kpi.apptToday')} value={fmtNum(apptTotal)} icon={<EventIcon />} tone="primary" />
        <StatCard label={t('kpi.apptDone')} value={fmtNum(APPTS.completed)} icon={<TaskAltIcon />} tone="success" />
        <StatCard label={t('kpi.apptLeft')} value={fmtNum(APPTS.remaining)} icon={<PendingActionsIcon />} tone="warning" />
      </Box>

      <Grid container spacing={3}>
        {/* Appointment progress donut */}
        <Grid item xs={12} md={5} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader
              avatar={<DonutLargeIcon color="primary" />}
              title={t('charts.apptToday')}
              subheader={t('charts.doneOfTotal', { done: fmtNum(APPTS.completed), total: fmtNum(apptTotal) })}
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Divider />
            <CardContent>
              <DonutChart
                centerValue={donePct}
                centerCaption={t('charts.completed')}
                segments={[
                  { value: APPTS.completed, color: theme.palette.success.main, label: t('charts.completed') },
                  { value: APPTS.remaining, color: theme.palette.warning.main, label: t('charts.remaining') },
                  { value: APPTS.noShow, color: theme.palette.error.main, label: t('charts.noShow') },
                ]}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Weekly visits trend */}
        <Grid item xs={12} md={7} lg={8}>
          <Card sx={{ height: '100%' }}>
            <CardHeader
              avatar={<ShowChartIcon color="primary" />}
              title={t('charts.weeklyVisits')}
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Divider />
            <CardContent>
              <TrendAreaChart points={trendPoints} formatValue={fmtNum} height={250} />
            </CardContent>
          </Card>
        </Grid>

        {/* Ward occupancy */}
        <Grid item xs={12} md={5} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader
              avatar={<HotelIcon color="primary" />}
              title={t('charts.wardOccupancy')}
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Divider />
            <CardContent>
              <WardOccupancy
                formatValue={fmtNum}
                wards={WARDS.map((w) => ({
                  name: t(`wards.${w.key}`),
                  occupied: w.occupied,
                  total: w.total,
                }))}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Today's schedule */}
        <Grid item xs={12} md={7} lg={8}>
          <Card sx={{ height: '100%' }}>
            <CardHeader
              avatar={<ScheduleIcon color="primary" />}
              title={t('charts.todaySchedule')}
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Divider />
            <CardContent sx={{ pt: 1 }}>
              <TodaySchedule items={SCHEDULE} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
