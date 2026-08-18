'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, CardContent, Typography, LinearProgress, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button,
} from '@mui/material';
import BedIcon from '@mui/icons-material/Hotel';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const WARDS = [
  { ward: 'Surgery', total: 20, occupied: 14 },
  { ward: 'Pediatrics', total: 16, occupied: 15 },
  { ward: 'Maternity', total: 18, occupied: 10 },
  { ward: 'ICU', total: 8, occupied: 7 },
];

const ROWS = [
  { patient: 'Gul Rahman', mrn: 'KBL-2606-000180', ward: 'Surgery', bed: 'S-07', admitted: '2026-06-20', status: 'admitted' },
  { patient: 'Sosan Ahmadi', mrn: 'KBL-2606-000188', ward: 'Maternity', bed: 'M-03', admitted: '2026-06-21', status: 'admitted' },
  { patient: 'Karim Noori', mrn: 'KBL-2606-000190', ward: 'ICU', bed: 'I-02', admitted: '2026-06-22', status: 'admitted' },
];

export default function AdmissionsPage() {
  const t = useTranslations('admissions');
  const c = useTranslations('common');
  const p = useTranslations('patients');

  return (
    <Box>
      <PageHeader title={t('title')} actionLabel={t('admit')} actionIcon={<BedIcon />} />
      <DemoBanner />

      <Typography variant="h6" sx={{ mb: 1 }}>{t('bedBoard')}</Typography>
      <Box
        sx={{
          display: 'grid', gap: 2, mb: 3,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        }}
      >
        {WARDS.map((w, i) => {
          const pct = Math.round((w.occupied / w.total) * 100);
          const color = pct >= 90 ? 'error' : pct >= 70 ? 'warning' : 'success';
          return (
            <Card key={i}>
              <CardContent>
                <Typography fontWeight={700}>{w.ward}</Typography>
                <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>
                  <LtrText>{`${w.occupied}/${w.total}`}</LtrText>
                </Typography>
                <LinearProgress variant="determinate" value={pct} color={color} sx={{ height: 8, borderRadius: 4 }} />
                <Typography variant="caption" color="text.secondary"><LtrText>{`${pct}%`}</LtrText></Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{c('patient')}</TableCell>
                <TableCell>{p('mrn')}</TableCell>
                <TableCell>{t('ward')}</TableCell>
                <TableCell>{t('bed')}</TableCell>
                <TableCell>{t('admittedAt')}</TableCell>
                <TableCell>{c('status')}</TableCell>
                <TableCell align="right">{c('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell>{r.patient}</TableCell>
                  <TableCell><LtrText>{r.mrn}</LtrText></TableCell>
                  <TableCell>{r.ward}</TableCell>
                  <TableCell><LtrText>{r.bed}</LtrText></TableCell>
                  <TableCell><LtrText>{r.admitted}</LtrText></TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined" color="secondary">{t('discharge')}</Button>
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
