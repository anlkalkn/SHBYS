'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const ROWS = [
  { time: '08:30', patient: 'Ahmad Zahir', mrn: 'KBL-2606-000147', doctor: 'Dr. Sahar Amini', dept: 'Cardiology', status: 'checkedIn' },
  { time: '09:00', patient: 'Fatima Noor', mrn: 'KBL-2606-000153', doctor: 'Dr. Yusuf Rahimi', dept: 'Internal Medicine', status: 'inProgress' },
  { time: '09:30', patient: 'Bilal Karimi', mrn: 'KBL-2606-000159', doctor: 'Dr. Sahar Amini', dept: 'Pediatrics', status: 'booked' },
  { time: '10:00', patient: 'Zahra Hosseini', mrn: 'KBL-2606-000164', doctor: 'Dr. Najib Wali', dept: 'Dermatology', status: 'completed' },
  { time: '10:30', patient: 'Omar Stanikzai', mrn: 'KBL-2606-000171', doctor: 'Dr. Yusuf Rahimi', dept: 'Internal Medicine', status: 'noShow' },
];

export default function AppointmentsPage() {
  const t = useTranslations('appointments');
  const c = useTranslations('common');
  const p = useTranslations('patients');

  return (
    <Box>
      <PageHeader title={t('title')} actionLabel={t('new')} actionIcon={<EventIcon />} />
      <DemoBanner />
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('time')}</TableCell>
                <TableCell>{c('patient')}</TableCell>
                <TableCell>{p('mrn')}</TableCell>
                <TableCell>{c('doctor')}</TableCell>
                <TableCell>{t('department')}</TableCell>
                <TableCell>{c('status')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell><LtrText>{r.time}</LtrText></TableCell>
                  <TableCell>{r.patient}</TableCell>
                  <TableCell><LtrText>{r.mrn}</LtrText></TableCell>
                  <TableCell>{r.doctor}</TableCell>
                  <TableCell>{r.dept}</TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
