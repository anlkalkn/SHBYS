'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button,
} from '@mui/material';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const ROWS = [
  { order: 'R-3041', patient: 'Omar Stanikzai', mrn: 'KBL-2606-000171', procedure: 'Chest X-Ray', modality: 'X-Ray', status: 'requested' },
  { order: 'R-3039', patient: 'Ahmad Zahir', mrn: 'KBL-2606-000147', procedure: 'CT Head', modality: 'CT', status: 'inProgress' },
  { order: 'R-3035', patient: 'Gul Rahman', mrn: 'KBL-2606-000180', procedure: 'Abdominal US', modality: 'Ultrasound', status: 'completed' },
];

export default function RadiologyPage() {
  const t = useTranslations('radiology');
  const c = useTranslations('common');
  const p = useTranslations('patients');

  return (
    <Box>
      <PageHeader title={t('title')} />
      <DemoBanner />
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('order')}</TableCell>
                <TableCell>{c('patient')}</TableCell>
                <TableCell>{p('mrn')}</TableCell>
                <TableCell>{t('procedure')}</TableCell>
                <TableCell>{t('modality')}</TableCell>
                <TableCell>{c('status')}</TableCell>
                <TableCell align="right">{c('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell><LtrText>{r.order}</LtrText></TableCell>
                  <TableCell>{r.patient}</TableCell>
                  <TableCell><LtrText>{r.mrn}</LtrText></TableCell>
                  <TableCell>{r.procedure}</TableCell>
                  <TableCell><LtrText>{r.modality}</LtrText></TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined">{t('report')}</Button>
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
