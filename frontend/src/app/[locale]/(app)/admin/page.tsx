'use client';

import { useTranslations } from 'next-intl';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Chip,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const ROWS = [
  { name: 'Sahar Amini', username: 'samini', role: 'Doctor', lastLogin: '2026-06-22 08:12', active: true },
  { name: 'Yusuf Rahimi', username: 'yrahimi', role: 'Doctor', lastLogin: '2026-06-22 07:55', active: true },
  { name: 'Nadia Karimi', username: 'nkarimi', role: 'Receptionist', lastLogin: '2026-06-21 16:40', active: true },
  { name: 'Bashir Wardak', username: 'bwardak', role: 'Pharmacist', lastLogin: '2026-06-20 11:05', active: false },
  { name: 'Admin', username: 'admin', role: 'Hospital Administrator', lastLogin: '2026-06-22 09:00', active: true },
];

export default function AdminPage() {
  const t = useTranslations('admin');
  const c = useTranslations('common');

  return (
    <Box>
      <PageHeader title={t('title')} actionLabel={c('new')} actionIcon={<PersonAddIcon />} />
      <DemoBanner />
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('username')}</TableCell>
                <TableCell>{t('role')}</TableCell>
                <TableCell>{t('lastLogin')}</TableCell>
                <TableCell>{t('active')}</TableCell>
                <TableCell align="right">{c('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell>
                    {r.name} · <LtrText>{r.username}</LtrText>
                  </TableCell>
                  <TableCell><Chip size="small" variant="outlined" label={r.role} /></TableCell>
                  <TableCell><LtrText>{r.lastLogin}</LtrText></TableCell>
                  <TableCell><StatusChip status={r.active ? 'active' : 'cancelled'} /></TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined">{c('edit')}</Button>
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
