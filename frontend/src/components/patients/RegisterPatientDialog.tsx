'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { addPatient, type DemoPatient } from '@/lib/demo/store';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onRegistered: (patient: DemoPatient) => void;
}

/** Front-desk patient registration. MRN and portal credentials are generated on save. */
export default function RegisterPatientDialog({ open, onClose, onRegistered }: Props) {
  const t = useTranslations('patients');
  const tRx = useTranslations('rx');
  const tG = useTranslations('gender');
  const c = useTranslations('common');

  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [allergies, setAllergies] = useState('');

  // Blank form each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    setName('');
    setGender('male');
    setAge('');
    setPhone('');
    setBloodType('O+');
    setAllergies('');
  }, [open]);

  const ageNum = Number(age);
  const canSave =
    name.trim().length > 1 && phone.trim().length >= 5 && Number.isFinite(ageNum) && ageNum > 0;

  const save = () => {
    if (!canSave) return;
    const patient = addPatient({
      name,
      gender,
      age: ageNum,
      phone,
      bloodType,
      allergies: allergies
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
    });
    onRegistered(patient);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t('register')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <Alert severity="info" icon={false}>
            {t('mrnAutoNote')}
          </Alert>
          <TextField
            label={t('name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              label={t('gender')}
              value={gender}
              onChange={(e) => setGender(e.target.value as 'male' | 'female')}
              sx={{ flex: 1 }}
            >
              <MenuItem value="male">{tG('male')}</MenuItem>
              <MenuItem value="female">{tG('female')}</MenuItem>
            </TextField>
            <TextField
              label={t('age')}
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/[^0-9]/g, ''))}
              required
              sx={{ flex: 1 }}
              inputProps={{ inputMode: 'numeric' }}
            />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label={t('phone')}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              sx={{ flex: 1 }}
              inputProps={{ inputMode: 'tel', dir: 'ltr' }}
            />
            <TextField
              select
              label={tRx('bloodType')}
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              sx={{ flex: 1 }}
            >
              {BLOOD_TYPES.map((b) => (
                <MenuItem key={b} value={b}>{b}</MenuItem>
              ))}
            </TextField>
          </Stack>
          <TextField
            label={tRx('allergies')}
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            helperText={t('allergiesHint')}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{c('cancel')}</Button>
        <Button variant="contained" onClick={save} disabled={!canSave} startIcon={<PersonAddIcon />}>
          {c('save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
