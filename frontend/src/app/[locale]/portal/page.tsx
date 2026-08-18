'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Alert, Box, Button, Card, CardContent, Chip, Divider, Snackbar, Stack, Tab, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Typography,
} from '@mui/material';
import MedicationIcon from '@mui/icons-material/Medication';
import ScienceIcon from '@mui/icons-material/Science';
import EventNoteIcon from '@mui/icons-material/EventNote';
import EventIcon from '@mui/icons-material/Event';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';
import BookAppointmentDialog from '@/components/appointments/BookAppointmentDialog';
import { useAuth } from '@/lib/demo/auth';
import {
  getLabReports, getPatient, getPatientAppointments, getPrescriptions,
  type Appointment, type DemoPatient, type LabReport, type Prescription,
} from '@/lib/demo/store';

export default function PatientPortalPage() {
  const t = useTranslations('portal');
  const tRx = useTranslations('rx');
  const tAppt = useTranslations('appt');
  const { user } = useAuth();

  const [tab, setTab] = useState(0);
  const [patient, setPatient] = useState<DemoPatient | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [labs, setLabs] = useState<LabReport[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [openBook, setOpenBook] = useState(false);
  const [booked, setBooked] = useState<Appointment | null>(null);

  useEffect(() => {
    if (!user || user.role !== 'patient') return;
    setPatient(getPatient(user.id) ?? null);
    setPrescriptions(getPrescriptions(user.id));
    setLabs(getLabReports(user.id));
    setAppointments(getPatientAppointments(user.id));
  }, [user]);

  if (!patient) return null;

  return (
    <Box>
      {/* Greeting */}
      <Card
        sx={{
          mb: 3,
          color: 'common.white',
          background: (theme) =>
            `linear-gradient(120deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
        }}
      >
        <CardContent>
          <Typography variant="h5" fontWeight={800}>
            {t('greeting', { name: patient.name })}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
            {t('subtitle')}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
            <Chip
              label={<LtrText>{patient.mrn}</LtrText>}
              size="small"
              sx={{ color: 'inherit', bgcolor: 'rgba(255,255,255,0.18)' }}
            />
            <Chip
              label={`${tRx('bloodType')}: ${patient.bloodType}`}
              size="small"
              sx={{ color: 'inherit', bgcolor: 'rgba(255,255,255,0.18)' }}
            />
          </Stack>
        </CardContent>
      </Card>

      <Tabs value={tab} onChange={(_, v: number) => setTab(v)} sx={{ mb: 2 }} variant="fullWidth">
        <Tab icon={<EventIcon />} iconPosition="start" label={tAppt('myAppointments')} />
        <Tab icon={<MedicationIcon />} iconPosition="start" label={t('myPrescriptions')} />
        <Tab icon={<ScienceIcon />} iconPosition="start" label={t('myLabs')} />
      </Tabs>

      {/* My appointments */}
      {tab === 0 && (
        <Stack spacing={2}>
          <Button
            variant="contained"
            size="large"
            startIcon={<EventAvailableIcon />}
            onClick={() => setOpenBook(true)}
            sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
          >
            {tAppt('newAppointment')}
          </Button>

          {appointments.length === 0 && (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              {tAppt('emptyAppts')}
            </Typography>
          )}
          {appointments.map((a) => (
            <Card key={a.id}>
              <CardContent>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ flexWrap: 'wrap', rowGap: 0.5 }}
                >
                  <EventIcon color="primary" fontSize="small" />
                  <Typography fontWeight={700}>
                    <LtrText>{`${a.date} · ${a.time}`}</LtrText>
                  </Typography>
                  <Box sx={{ flexGrow: 1 }} />
                  <StatusChip status={a.status} />
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
                  <MedicalServicesIcon fontSize="small" color="action" />
                  <Typography variant="subtitle1" fontWeight={600}>
                    {a.doctorName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    — {a.specialty}
                  </Typography>
                </Stack>
                {a.reason && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {a.reason}
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* My prescriptions */}
      {tab === 1 && (
        <Stack spacing={2}>
          {prescriptions.length === 0 && (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              {tRx('empty')}
            </Typography>
          )}
          {prescriptions.map((rx) => (
            <Card key={rx.id}>
              <CardContent>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ mb: 1, flexWrap: 'wrap', rowGap: 0.5 }}
                >
                  <EventNoteIcon color="primary" fontSize="small" />
                  <Typography fontWeight={700}><LtrText>{rx.rxNo}</LtrText></Typography>
                  <Typography variant="body2" color="text.secondary">
                    <LtrText>{rx.date}</LtrText>
                  </Typography>
                  <Box sx={{ flexGrow: 1 }} />
                  <StatusChip status={rx.status} />
                </Stack>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.5 }}>
                  {rx.diagnosis}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {tRx('writtenBy')}: {rx.doctorName} — {rx.specialty}
                </Typography>
                <Divider sx={{ my: 1.5 }} />
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{tRx('drug')}</TableCell>
                        <TableCell>{tRx('dose')}</TableCell>
                        <TableCell>{tRx('frequency')}</TableCell>
                        <TableCell>{tRx('duration')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rx.items.map((it, i) => (
                        <TableRow key={i}>
                          <TableCell>{it.drug}</TableCell>
                          <TableCell>{it.dose}</TableCell>
                          <TableCell>{it.frequency}</TableCell>
                          <TableCell>{it.duration}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                {rx.notes && (
                  <Alert severity="info" icon={false} sx={{ mt: 1.5 }}>
                    {rx.notes}
                  </Alert>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* My lab results */}
      {tab === 2 && (
        <Stack spacing={2}>
          {labs.length === 0 && (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              {tRx('labEmpty')}
            </Typography>
          )}
          {labs.map((lab) => (
            <Card key={lab.id}>
              <CardContent>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ mb: 1, flexWrap: 'wrap', rowGap: 0.5 }}
                >
                  <ScienceIcon color="primary" fontSize="small" />
                  <Typography fontWeight={700}><LtrText>{lab.orderNo}</LtrText></Typography>
                  <Typography variant="body2" color="text.secondary">
                    <LtrText>{lab.date}</LtrText>
                  </Typography>
                  <Box sx={{ flexGrow: 1 }} />
                  <StatusChip status={lab.status} />
                </Stack>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                  {lab.panel}
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{tRx('test')}</TableCell>
                        <TableCell>{tRx('result')}</TableCell>
                        <TableCell>{tRx('refRange')}</TableCell>
                        <TableCell />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {lab.rows.map((r, i) => (
                        <TableRow key={i}>
                          <TableCell>{r.test}</TableCell>
                          <TableCell><LtrText>{`${r.result} ${r.unit}`}</LtrText></TableCell>
                          <TableCell><LtrText>{r.ref}</LtrText></TableCell>
                          <TableCell><StatusChip status={r.flag} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <BookAppointmentDialog
        open={openBook}
        onClose={() => setOpenBook(false)}
        fixedPatient={{ id: patient.id, name: patient.name }}
        onBooked={(a) => {
          setBooked(a);
          setAppointments(getPatientAppointments(patient.id));
        }}
      />

      <Snackbar
        open={Boolean(booked)}
        autoHideDuration={4000}
        onClose={() => setBooked(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setBooked(null)}>
          {booked &&
            tAppt('bookedToast', {
              patient: booked.patientName,
              doctor: booked.doctorName,
              time: booked.time,
            })}
        </Alert>
      </Snackbar>
    </Box>
  );
}
