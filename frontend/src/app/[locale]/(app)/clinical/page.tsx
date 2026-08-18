'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button,
} from '@mui/material';
import StethoscopeIcon from '@mui/icons-material/MedicalServices';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import LtrText from '@/components/common/LtrText';

const ROWS = [
  { patient: 'Fatima Noor', mrn: 'KBL-2606-000153', complaint: 'Fever, sore throat', diagnosis: 'Acute URTI', started: '09:05' },
  { patient: 'Ahmad Zahir', mrn: 'KBL-2606-000147', complaint: 'Chest pain', diagnosis: '—', started: '08:40' },
  { patient: 'Gul Rahman', mrn: 'KBL-2606-000180', complaint: 'Headache, dizziness', diagnosis: 'Hypertension', started: '10:15' },
];

export default function ClinicalPage() {
  const t = useTranslations('clinical');
  const c = useTranslations('common');
  const p = useTranslations('patients');

  return (
    <Box>
      <PageHeader title={t('title')} actionLabel={t('newEncounter')} actionIcon={<StethoscopeIcon />} />
      <DemoBanner />
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{c('patient')}</TableCell>
                <TableCell>{p('mrn')}</TableCell>
                <TableCell>{t('complaint')}</TableCell>
                <TableCell>{t('diagnosis')}</TableCell>
                <TableCell>{t('startedAt')}</TableCell>
                <TableCell align="right">{c('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell>{r.patient}</TableCell>
                  <TableCell><LtrText>{r.mrn}</LtrText></TableCell>
                  <TableCell>{r.complaint}</TableCell>
                  <TableCell>{r.diagnosis}</TableCell>
                  <TableCell><LtrText>{r.started}</LtrText></TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined">{c('view')}</Button>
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
