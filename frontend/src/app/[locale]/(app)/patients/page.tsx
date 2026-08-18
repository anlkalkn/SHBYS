'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Box, Button, Card, InputAdornment, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography, Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import LtrText from '@/components/common/LtrText';

// Sample rows — in production this is GET /api/patients?term=... (Dapper search).
const SAMPLE = [
  { id: 1, mrn: 'KBL-2606-000147', name: 'Ahmad Zahir', gender: 'male', age: 34, phone: '0700123456', lastVisit: '2026-06-18' },
  { id: 2, mrn: 'KBL-2606-000153', name: 'Fatima Noor', gender: 'female', age: 27, phone: '0744555121', lastVisit: '2026-06-21' },
  { id: 3, mrn: 'KBL-2606-000159', name: 'Bilal Karimi', gender: 'male', age: 9, phone: '0788909090', lastVisit: '2026-06-20' },
];

export default function PatientsPage() {
  const t = useTranslations('patients');
  const tGender = useTranslations('gender');
  const [term, setTerm] = useState('');

  const rows = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) return SAMPLE;
    return SAMPLE.filter(
      (r) => r.mrn.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.phone.includes(q)
    );
  }, [term]);

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2, gap: 2 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Button variant="contained" startIcon={<PersonAddIcon />}>
          {t('register')}
        </Button>
      </Stack>

      <TextField
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder={t('searchPlaceholder')}
        sx={{ mb: 2, maxWidth: 560 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('mrn')}</TableCell>
                <TableCell>{t('name')}</TableCell>
                <TableCell>{t('gender')}</TableCell>
                <TableCell>{t('age')}</TableCell>
                <TableCell>{t('phone')}</TableCell>
                <TableCell>{t('lastVisit')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} hover sx={{ cursor: 'pointer' }}>
                  {/* MRN & phone stay LTR even in RTL layouts. */}
                  <TableCell>
                    <LtrText>{r.mrn}</LtrText>
                  </TableCell>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      color={r.gender === 'female' ? 'secondary' : 'default'}
                      label={tGender(r.gender)}
                    />
                  </TableCell>
                  <TableCell>{r.age}</TableCell>
                  <TableCell>
                    <LtrText>{r.phone}</LtrText>
                  </TableCell>
                  <TableCell>
                    <LtrText>{r.lastVisit}</LtrText>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography align="center" color="text.secondary" sx={{ py: 4 }}>
                      —
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
