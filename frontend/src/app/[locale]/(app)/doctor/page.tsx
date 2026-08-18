'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Avatar, Box, Card, Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Typography, Button,
} from '@mui/material';
import FolderSharedIcon from '@mui/icons-material/FolderShared';
import PageHeader from '@/components/common/PageHeader';
import LtrText from '@/components/common/LtrText';
import { useRouter } from '@/i18n/routing';
import { getDb, getPrescriptions, type DemoPatient } from '@/lib/demo/store';

/** Doctor home: the doctor's patient panel — open a file to see history & prescribe. */
export default function DoctorPatientsPage() {
  const t = useTranslations('rx');
  const tP = useTranslations('patients');
  const tG = useTranslations('gender');
  const router = useRouter();

  const [patients, setPatients] = useState<DemoPatient[]>([]);
  const [rxCounts, setRxCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const db = getDb();
    setPatients(db.patients);
    setRxCounts(
      Object.fromEntries(db.patients.map((p) => [p.id, getPrescriptions(p.id).length]))
    );
  }, []);

  return (
    <Box>
      <PageHeader title={t('myPatients')} />
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{tP('name')}</TableCell>
                <TableCell>{tP('mrn')}</TableCell>
                <TableCell>{tP('gender')}</TableCell>
                <TableCell>{tP('age')}</TableCell>
                <TableCell>{t('title')}</TableCell>
                <TableCell>{tP('lastVisit')}</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {patients.map((p) => (
                <TableRow
                  key={p.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => router.push(`/doctor/${p.id}`)}
                >
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar sx={{ width: 34, height: 34, bgcolor: p.gender === 'female' ? 'secondary.main' : 'primary.main', fontSize: 15 }}>
                        {p.name.charAt(0)}
                      </Avatar>
                      <Typography fontWeight={600}>{p.name}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell><LtrText>{p.mrn}</LtrText></TableCell>
                  <TableCell>
                    <Chip size="small" color={p.gender === 'female' ? 'secondary' : 'default'} label={tG(p.gender)} />
                  </TableCell>
                  <TableCell>{p.age}</TableCell>
                  <TableCell>
                    <Chip size="small" variant="outlined" label={rxCounts[p.id] ?? 0} />
                  </TableCell>
                  <TableCell><LtrText>{p.lastVisit}</LtrText></TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined" startIcon={<FolderSharedIcon />}>
                      {t('patientFile')}
                    </Button>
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
