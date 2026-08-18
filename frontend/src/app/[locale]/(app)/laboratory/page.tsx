'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button,
} from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const ROWS = [
  { order: 'L-10231', patient: 'Ahmad Zahir', mrn: 'KBL-2606-000147', tests: 'CBC, BUN, Creatinine', priority: 'Routine', status: 'collected' },
  { order: 'L-10228', patient: 'Fatima Noor', mrn: 'KBL-2606-000153', tests: 'FBS', priority: 'Routine', status: 'resulted' },
  { order: 'L-10233', patient: 'Omar Stanikzai', mrn: 'KBL-2606-000171', tests: 'Troponin', priority: 'STAT', status: 'requested' },
  { order: 'L-10219', patient: 'Zahra Hosseini', mrn: 'KBL-2606-000164', tests: 'LFT', priority: 'Routine', status: 'approved' },
];

export default function LaboratoryPage() {
  const t = useTranslations('laboratory');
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
                <TableCell>{t('tests')}</TableCell>
                <TableCell>{t('priority')}</TableCell>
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
                  <TableCell>{r.tests}</TableCell>
                  <TableCell><LtrText>{r.priority}</LtrText></TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                  <TableCell align="right">
                    {r.status === 'resulted' ? (
                      <Button size="small" variant="contained" color="success">{t('approve')}</Button>
                    ) : (
                      <Button size="small" variant="outlined" startIcon={<ScienceIcon />}>{t('enterResult')}</Button>
                    )}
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
