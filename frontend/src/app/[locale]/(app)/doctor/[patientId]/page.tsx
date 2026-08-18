'use client';

import { use, useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Avatar, Box, Button, Card,
  CardContent, CardHeader, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  Grid, IconButton, Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TextField, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MedicationIcon from '@mui/icons-material/Medication';
import ScienceIcon from '@mui/icons-material/Science';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import PageHeader from '@/components/common/PageHeader';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/lib/demo/auth';
import {
  addPrescription, getLabReports, getPatient, getPrescriptions,
  type DemoPatient, type LabReport, type Prescription, type PrescriptionItem,
} from '@/lib/demo/store';

const EMPTY_ITEM: PrescriptionItem = { drug: '', dose: '', frequency: '', duration: '' };

export default function DoctorPatientFilePage({
  params,
}: {
  params: Promise<{ patientId: string }>;
}) {
  const { patientId } = use(params);
  const t = useTranslations('rx');
  const tG = useTranslations('gender');
  const tP = useTranslations('patients');
  const c = useTranslations('common');
  const router = useRouter();
  const { user } = useAuth();

  const [patient, setPatient] = useState<DemoPatient | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [labs, setLabs] = useState<LabReport[]>([]);

  // Write-prescription dialog state
  const [open, setOpen] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PrescriptionItem[]>([{ ...EMPTY_ITEM }]);
  const [saved, setSaved] = useState(false);

  const reload = useCallback(() => {
    setPatient(getPatient(patientId) ?? null);
    setPrescriptions(getPrescriptions(patientId));
    setLabs(getLabReports(patientId));
  }, [patientId]);

  useEffect(() => reload(), [reload]);

  const setItem = (i: number, field: keyof PrescriptionItem, value: string) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));

  const canSave =
    diagnosis.trim().length > 0 &&
    items.length > 0 &&
    items.every((it) => it.drug.trim() && it.dose.trim() && it.frequency.trim() && it.duration.trim());

  const save = () => {
    if (!canSave || !user || user.role !== 'doctor' || !patient) return;
    addPrescription({
      patientId: patient.id,
      doctorId: user.id,
      doctorName: user.name,
      specialty: user.specialty,
      diagnosis: diagnosis.trim(),
      notes: notes.trim() || undefined,
      items: items.map((it) => ({
        drug: it.drug.trim(), dose: it.dose.trim(),
        frequency: it.frequency.trim(), duration: it.duration.trim(),
      })),
    });
    setOpen(false);
    setDiagnosis('');
    setNotes('');
    setItems([{ ...EMPTY_ITEM }]);
    setSaved(true);
    reload();
  };

  if (!patient) return null;

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <IconButton onClick={() => router.push('/doctor')} aria-label={t('myPatients')}>
          {/* MUI RTL theme mirrors the icon automatically */}
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="body2" color="text.secondary">{t('myPatients')}</Typography>
      </Stack>

      <PageHeader
        title={t('patientFile')}
        actionLabel={t('write')}
        actionIcon={<NoteAddIcon />}
        onAction={() => setOpen(true)}
      />

      {/* Patient summary */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: patient.gender === 'female' ? 'secondary.main' : 'primary.main', fontSize: 26 }}>
              {patient.name.charAt(0)}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" fontWeight={700}>{patient.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                <LtrText>{patient.mrn}</LtrText> · {tG(patient.gender)} · {patient.age} · <LtrText>{patient.phone}</LtrText>
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`${t('bloodType')}: ${patient.bloodType}`} color="info" variant="outlined" />
              {patient.allergies.length > 0 ? (
                patient.allergies.map((a) => (
                  <Chip key={a} icon={<WarningAmberIcon />} label={a} color="error" variant="outlined" />
                ))
              ) : (
                <Chip label={t('noAllergies')} color="success" variant="outlined" />
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Prescription history */}
        <Grid item xs={12} lg={7}>
          <Card>
            <CardHeader
              avatar={<MedicationIcon color="primary" />}
              title={t('history')}
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Divider />
            {prescriptions.length === 0 ? (
              <CardContent>
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                  {t('empty')}
                </Typography>
              </CardContent>
            ) : (
              prescriptions.map((rx) => (
                <Accordion key={rx.id} disableGutters elevation={0} sx={{ '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={2}
                      sx={{ width: '100%', pr: 1, flexWrap: 'wrap', rowGap: 0.5 }}
                    >
                      <Typography fontWeight={700} sx={{ minWidth: 110 }}>
                        <LtrText>{rx.rxNo}</LtrText>
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 90 }}>
                        <LtrText>{rx.date}</LtrText>
                      </Typography>
                      <Typography variant="body2" sx={{ flexGrow: 1 }}>{rx.diagnosis}</Typography>
                      <StatusChip status={rx.status} />
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>{t('drug')}</TableCell>
                            <TableCell>{t('dose')}</TableCell>
                            <TableCell>{t('frequency')}</TableCell>
                            <TableCell>{t('duration')}</TableCell>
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
                      <Alert severity="info" sx={{ mt: 1.5 }} icon={false}>
                        {rx.notes}
                      </Alert>
                    )}
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      {t('writtenBy')}: {rx.doctorName} — {rx.specialty}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))
            )}
          </Card>
        </Grid>

        {/* Lab results */}
        <Grid item xs={12} lg={5}>
          <Card>
            <CardHeader
              avatar={<ScienceIcon color="primary" />}
              title={t('labResults')}
              titleTypographyProps={{ variant: 'h6' }}
            />
            <Divider />
            {labs.length === 0 ? (
              <CardContent>
                <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                  {t('labEmpty')}
                </Typography>
              </CardContent>
            ) : (
              labs.map((lab) => (
                <Accordion key={lab.id} disableGutters elevation={0} sx={{ '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%', pr: 1, flexWrap: 'wrap', rowGap: 0.5 }}>
                      <Typography fontWeight={700} sx={{ minWidth: 80 }}>
                        <LtrText>{lab.orderNo}</LtrText>
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        <LtrText>{lab.date}</LtrText>
                      </Typography>
                      <Typography variant="body2" sx={{ flexGrow: 1 }}>{lab.panel}</Typography>
                      <StatusChip status={lab.status} />
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pt: 0 }}>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>{t('test')}</TableCell>
                            <TableCell>{t('result')}</TableCell>
                            <TableCell>{t('refRange')}</TableCell>
                            <TableCell />
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {lab.rows.map((r, i) => (
                            <TableRow key={i}>
                              <TableCell>{r.test}</TableCell>
                              <TableCell>
                                <LtrText>{`${r.result} ${r.unit}`}</LtrText>
                              </TableCell>
                              <TableCell><LtrText>{r.ref}</LtrText></TableCell>
                              <TableCell><StatusChip status={r.flag} /></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </AccordionDetails>
                </Accordion>
              ))
            )}
          </Card>
        </Grid>
      </Grid>

      {/* Write prescription dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{t('write')} — {patient.name}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            {patient.allergies.length > 0 && (
              <Alert severity="warning" icon={<WarningAmberIcon />}>
                {t('allergies')}: {patient.allergies.join(', ')}
              </Alert>
            )}
            <TextField
              label={t('diagnosis')}
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              required
              fullWidth
            />
            <Typography variant="subtitle2">{t('medications')}</Typography>
            {items.map((it, i) => (
              <Stack key={i} direction={{ xs: 'column', md: 'row' }} spacing={1} alignItems={{ md: 'center' }}>
                <TextField
                  label={t('drug')}
                  value={it.drug}
                  onChange={(e) => setItem(i, 'drug', e.target.value)}
                  size="small"
                  sx={{ flexGrow: 2, minWidth: 180 }}
                />
                <TextField
                  label={t('dose')}
                  value={it.dose}
                  onChange={(e) => setItem(i, 'dose', e.target.value)}
                  size="small"
                  sx={{ flexGrow: 1 }}
                />
                <TextField
                  label={t('frequency')}
                  value={it.frequency}
                  onChange={(e) => setItem(i, 'frequency', e.target.value)}
                  size="small"
                  sx={{ flexGrow: 1 }}
                />
                <TextField
                  label={t('duration')}
                  value={it.duration}
                  onChange={(e) => setItem(i, 'duration', e.target.value)}
                  size="small"
                  sx={{ flexGrow: 1 }}
                />
                <IconButton
                  onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}
                  disabled={items.length === 1}
                  aria-label={t('removeDrug')}
                >
                  <DeleteOutlineIcon />
                </IconButton>
              </Stack>
            ))}
            <Box>
              <Button startIcon={<AddIcon />} onClick={() => setItems((prev) => [...prev, { ...EMPTY_ITEM }])}>
                {t('addDrug')}
              </Button>
            </Box>
            <TextField
              label={t('notes')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{c('cancel')}</Button>
          <Button variant="contained" onClick={save} disabled={!canSave} startIcon={<NoteAddIcon />}>
            {t('saveRx')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setSaved(false)}>
          {t('savedToast')}
        </Alert>
      </Snackbar>
    </Box>
  );
}
