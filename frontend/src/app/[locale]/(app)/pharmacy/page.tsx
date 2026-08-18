'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, CardContent, Typography, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Button,
} from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import MedicationIcon from '@mui/icons-material/Medication';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const ALERTS = [
  { name: 'Amoxicillin 500mg', onHand: 8, reorder: 50, level: 'low' },
  { name: 'Insulin (Regular)', onHand: 2, reorder: 30, level: 'critical' },
  { name: 'Paracetamol 500mg', onHand: 40, reorder: 100, level: 'low' },
];

const STOCK = [
  { name: 'Amoxicillin 500mg', onHand: 8, reorder: 50, expiry: '2026-11', status: 'low' },
  { name: 'Insulin (Regular)', onHand: 2, reorder: 30, expiry: '2026-09', status: 'critical' },
  { name: 'Paracetamol 500mg', onHand: 40, reorder: 100, expiry: '2027-02', status: 'low' },
  { name: 'Metformin 850mg', onHand: 320, reorder: 80, expiry: '2027-06', status: 'normal' },
  { name: 'Omeprazole 20mg', onHand: 210, reorder: 60, expiry: '2027-01', status: 'normal' },
];

export default function PharmacyPage() {
  const t = useTranslations('pharmacy');
  const c = useTranslations('common');

  return (
    <Box>
      <PageHeader title={t('title')} actionLabel={t('dispense')} actionIcon={<MedicationIcon />} />
      <DemoBanner />

      <Typography variant="h6" sx={{ mb: 1 }}>{t('lowStockAlerts')}</Typography>
      <Box
        sx={{
          display: 'grid', gap: 2, mb: 3,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
        }}
      >
        {ALERTS.map((a, i) => (
          <Card key={i} sx={{ borderInlineStart: 4, borderColor: a.level === 'critical' ? 'error.main' : 'warning.main' }}>
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                <WarningIcon color={a.level === 'critical' ? 'error' : 'warning'} />
                <StatusChip status={a.level} />
              </Stack>
              <Typography fontWeight={700}>{a.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {t('stock')}: <LtrText>{a.onHand}</LtrText> · {t('reorder')}: <LtrText>{a.reorder}</LtrText>
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Typography variant="h6" sx={{ mb: 1 }}>{t('inventory')}</Typography>
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('medication')}</TableCell>
                <TableCell>{t('stock')}</TableCell>
                <TableCell>{t('reorder')}</TableCell>
                <TableCell>{t('expiry')}</TableCell>
                <TableCell>{c('status')}</TableCell>
                <TableCell align="right">{c('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {STOCK.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell>{r.name}</TableCell>
                  <TableCell><LtrText>{r.onHand}</LtrText></TableCell>
                  <TableCell><LtrText>{r.reorder}</LtrText></TableCell>
                  <TableCell><LtrText>{r.expiry}</LtrText></TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined">{t('dispense')}</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
