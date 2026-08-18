'use client';

import { useCallback, useEffect, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import {
  Alert, Avatar, Box, Button, Card, CardContent, CardHeader, Chip, Divider, Grid, Snackbar,
  Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ScheduleIcon from '@mui/icons-material/Schedule';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';
import BookAppointmentDialog from '@/components/appointments/BookAppointmentDialog';
import RegisterPatientDialog from '@/components/patients/RegisterPatientDialog';
import {
  getAppointmentsForDate, getDoctors, getFreeSlots,
  type Appointment, type DemoDoctor, type DemoPatient,
} from '@/lib/demo/store';

export default function ReceptionPage() {
  const t = useTranslations('appt');
  const tP = useTranslations('patients');
  const c = useTranslations('common');
  const format = useFormatter();

  const [doctors, setDoctors] = useState<DemoDoctor[]>([]);
  const [freeSlots, setFreeSlots] = useState<Record<string, string[]>>({});
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [open, setOpen] = useState(false);
  const [booked, setBooked] = useState<Appointment | null>(null);
  const [openRegister, setOpenRegister] = useState(false);
  const [registered, setRegistered] = useState<DemoPatient | null>(null);

  const reload = useCallback(() => {
    const docs = getDoctors();
    setDoctors(docs);
    setFreeSlots(Object.fromEntries(docs.map((d) => [d.id, getFreeSlots(d.id)])));
    setAppointments(getAppointmentsForDate());
  }, []);

  useEffect(() => reload(), [reload]);

  const today = format.dateTime(new Date(), { dateStyle: 'full' });

  const statusKey = (d: DemoDoctor) => {
    if (d.nowStatus === 'off') return 'statusOff';
    if ((freeSlots[d.id] ?? []).length === 0) return 'fullyBooked';
    return d.nowStatus === 'busy' ? 'statusBusy' : 'statusFree';
  };
  const statusColor = (key: string) =>
    key === 'statusFree' ? 'success' : key === 'statusBusy' ? 'warning' : 'default';

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 0.5, gap: 2, flexWrap: 'wrap' }}
      >
        <Typography variant="h4">{t('deskTitle')}</Typography>
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            startIcon={<PersonAddIcon />}
            onClick={() => setOpenRegister(true)}
          >
            {tP('register')}
          </Button>
          <Button
            variant="contained"
            startIcon={<EventAvailableIcon />}
            onClick={() => setOpen(true)}
          >
            {t('newAppointment')}
          </Button>
        </Stack>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {today}
      </Typography>

      {/* Doctor availability board */}
      <Typography variant="h6" sx={{ mb: 1.5 }}>{t('availableDoctors')}</Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {doctors.map((d) => {
          const key = statusKey(d);
          const free = freeSlots[d.id] ?? [];
          const off = d.nowStatus === 'off';
          return (
            <Grid item xs={12} sm={6} md={4} key={d.id}>
              <Card sx={{ height: '100%', opacity: off ? 0.6 : 1 }}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                    <Avatar sx={{ bgcolor: off ? 'action.disabled' : 'secondary.main', width: 48, height: 48 }}>
                      <MedicalServicesIcon />
                    </Avatar>
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography fontWeight={700} noWrap>{d.name}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {d.specialty} · {t('room', { n: d.room })}
                      </Typography>
                    </Box>
                    <Chip size="small" color={statusColor(key)} label={t(key)} />
                  </Stack>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      {off || free.length === 0 ? '—' : t('nextFree', { time: free[0] })}
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color={!off && free.length ? 'success.main' : 'text.disabled'}
                    >
                      {off ? t('statusOff') : t('freeSlots', { count: free.length })}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Today's bookings */}
      <Card>
        <CardHeader
          avatar={<ScheduleIcon color="secondary" />}
          title={t('todayAppts')}
          titleTypographyProps={{ variant: 'h6' }}
        />
        <Divider />
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{c('time')}</TableCell>
                <TableCell>{c('patient')}</TableCell>
                <TableCell>{c('doctor')}</TableCell>
                <TableCell>{t('reasonCol')}</TableCell>
                <TableCell>{c('status')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appointments.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell><LtrText>{a.time}</LtrText></TableCell>
                  <TableCell>{a.patientName}</TableCell>
                  <TableCell>{a.doctorName}</TableCell>
                  <TableCell>{a.reason ?? '—'}</TableCell>
                  <TableCell><StatusChip status={a.status} /></TableCell>
                </TableRow>
              ))}
              {appointments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography align="center" color="text.secondary" sx={{ py: 3 }}>—</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <BookAppointmentDialog
        open={open}
        onClose={() => setOpen(false)}
        onBooked={(a) => { setBooked(a); reload(); }}
      />

      <RegisterPatientDialog
        open={openRegister}
        onClose={() => setOpenRegister(false)}
        onRegistered={(p) => setRegistered(p)}
      />

      <Snackbar
        open={Boolean(booked)}
        autoHideDuration={4000}
        onClose={() => setBooked(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setBooked(null)}>
          {booked &&
            t('bookedToast', {
              patient: booked.patientName,
              doctor: booked.doctorName,
              time: booked.time,
            })}
        </Alert>
      </Snackbar>

      {/* Stays until dismissed so the clerk can read the credentials out to the patient. */}
      <Snackbar
        open={Boolean(registered)}
        onClose={() => setRegistered(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setRegistered(null)}>
          {registered && (
            <>
              {tP('registeredToast', { name: registered.name, mrn: registered.mrn })}
              <br />
              {tP('portalCreds', {
                username: registered.username,
                password: registered.password,
              })}
            </>
          )}
        </Alert>
      </Snackbar>
    </Box>
  );
}
