'use client';

import { useTranslations } from 'next-intl';
import { Box, Card, CardContent, CardActions, Typography, Button, Stack } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableViewIcon from '@mui/icons-material/TableView';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';

const GROUPS = [
  { category: 'operational', items: ['dailyCensus', 'occupancy'] },
  { category: 'clinical', items: ['labTurnaround', 'diagnosisTrends'] },
  { category: 'financial', items: ['revenue', 'pharmacyConsumption'] },
] as const;

export default function ReportsPage() {
  const t = useTranslations('reports');
  const c = useTranslations('common');

  return (
    <Box>
      <PageHeader title={t('title')} />
      <DemoBanner />

      {GROUPS.map((g) => (
        <Box key={g.category} sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>{t(g.category)}</Typography>
          <Box
            sx={{
              display: 'grid', gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            }}
          >
            {g.items.map((item) => (
              <Card key={item}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <AssessmentIcon color="primary" />
                    <Typography fontWeight={700}>{t(item)}</Typography>
                  </Stack>
                </CardContent>
                <CardActions>
                  <Button size="small" startIcon={<PictureAsPdfIcon />}>{c('exportPdf')}</Button>
                  <Button size="small" startIcon={<TableViewIcon />}>{c('exportExcel')}</Button>
                </CardActions>
              </Card>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
