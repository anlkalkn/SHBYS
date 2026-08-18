'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Avatar, Box, Button, Card, CardActionArea, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import LtrText from '@/components/common/LtrText';
import {
  addAppointment, getDb, getFreeSlots,
  type Appointment, type DemoDoctor, type DemoPatient,
} from '@/lib/demo/store';

interface Props {
  open: boolean;
  onClose: () => void;
  onBooked: (appt: Appointment) => void;
  /** Set → patient self-booking; unset → reception picks the patient. */
  fixedPatient?: { id: string; name: string };
}

/**
 * Shared booking flow: pick a doctor (availability-aware) → pick a free slot → confirm.
 * Used by both the patient portal and the front-desk screen.
 */
export default function BookAppointmentDialog({ open, onClose, onBooked, fixedPatient }: Props) {
  const t = useTranslations('appt');
  const c = useTranslations('common');

  const [doctors, setDoctors] = useState<DemoDoctor[]>([]);
  const [patients, setPatients] = useState<DemoPatient[]>([]);
  const [freeSlots, setFreeSlots] = useState<Record<string, string[]>>({});

  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');

  // Refresh availability every time the dialog opens.
  useEffect(() => {
    if (!open) return;
    const db = getDb();
    setDoctors(db.doctors);
    setPatients(db.patients);
    setFreeSlots(Object.fromEntries(db.doctors.map((d) => [d.id, getFreeSlots(d.id)])));
    setPatientId(fixedPatient?.id ?? '');
    setDoctorId('');
    setTime('');
    setReason('');
  }, [open, fixedPatient?.id]);

  const selected = doctors.find((d) => d.id === doctorId);
  const slots = doctorId ? (freeSlots[doctorId] ?? []) : [];

  const statusKey = (d: DemoDoctor) => {
    if (d.nowStatus === 'off') return 'statusOff';
    if ((freeSlots[d.id] ?? []).length === 0) return 'fullyBooked';
    return d.nowStatus === 'busy' ? 'statusBusy' : 'statusFree';
  };
  const statusColor = (key: string) =>
    key === 'statusFree' ? 'success' : key === 'statusBusy' ? 'warning' : 'default';
  const bookable = (d: DemoDoctor) => d.nowStatus !== 'off' && (freeSlots[d.id] ?? []).length > 0;

  const canConfirm = Boolean(doctorId && time && (fixedPatient || patientId));

  const confirm = () => {
    if (!canConfirm) return;
    const patient = fixedPatient ?? patients.find((p) => p.id === patientId);
    if (!patient) return;
    const appt = addAppointment({
      patientId: patient.id,
      patientName: patient.name,
      doctorId,
      time,
      reason: reason.trim() || undefined,
      bookedBy: fixedPatient ? 'patient' : 'reception',
    });
    onBooked(appt);
    onClose();
  };

  const doctorCards = useMemo(
    () =>
      doctors.map((d) => {
        const key = statusKey(d);
        const isSelected = d.id === doctorId;
        const enabled = bookable(d);
        return (
          <Card
            key={d.id}
            variant="outlined"
            sx={{
              opacity: enabled ? 1 : 0.55,
              borderColor: isSelected ? 'primary.main' : 'divider',
              borderWidth: isSelected ? 2 : 1,
            }}
          >
            <CardActionArea
              disabled={!enabled}
              onClick={() => { setDoctorId(d.id); setTime(''); }}
              sx={{ p: 1.5 }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ bgcolor: enabled ? 'primary.main' : 'action.disabled' }}>
                  <MedicalServicesIcon fontSize="small" />
                </Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>{d.name}</Typography>
                  <Typography variant="caption" color="text.secondary" noWrap component="div">
                    {d.specialty} · {t('room', { n: d.room })}
                  </Typography>
                </Box>
                <Stack alignItems="flex-end" spacing={0.5}>
                  <Chip size="small" color={statusColor(key)} label={t(key)} />
                  {enabled && (
                    <Typography variant="caption" color="text.secondary">
                      {t('freeSlots', { count: (freeSlots[d.id] ?? []).length })}
                    </Typography>
                  )}
                </Stack>
              </Stack>
            </CardActionArea>
          </Card>
        );
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doctors, doctorId, freeSlots]
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('newAppointment')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          {!fixedPatient && (
            <TextField
              select
              label={t('selectPatient')}
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              required
            >
              {patients.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name} — <LtrText>{p.mrn}</LtrText>
                </MenuItem>
              ))}
            </TextField>
          )}

          <Typography variant="subtitle2">{t('selectDoctor')}</Typography>
          <Stack spacing={1}>{doctorCards}</Stack>

          {selected && (
            <>
              <Typography variant="subtitle2">{t('selectTime')}</Typography>
              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
                {slots.map((s) => (
                  <Chip
                    key={s}
                    label={<LtrText>{s}</LtrText>}
                    color={time === s ? 'primary' : 'default'}
                    variant={time === s ? 'filled' : 'outlined'}
                    onClick={() => setTime(s)}
                    sx={{ minWidth: 68 }}
                  />
                ))}
              </Stack>
            </>
          )}

          <TextField
            label={t('reason')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            multiline
            minRows={2}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{c('cancel')}</Button>
        <Button
          variant="contained"
          onClick={confirm}
          disabled={!canConfirm}
          startIcon={<EventAvailableIcon />}
        >
          {t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
