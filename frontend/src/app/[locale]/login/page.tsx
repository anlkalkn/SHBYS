'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  Alert, Avatar, Box, Button, Card, CardActionArea, Chip, Divider, InputAdornment, Stack,
  TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import PersonIcon from '@mui/icons-material/Person';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import LockIcon from '@mui/icons-material/Lock';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LoginIcon from '@mui/icons-material/Login';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/lib/demo/auth';
import { getDb } from '@/lib/demo/store';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import LtrText from '@/components/common/LtrText';

type Role = 'doctor' | 'reception' | 'patient';

interface DemoAccount {
  name: string;
  detail: string;
  username: string;
  password: string;
}

const HOME: Record<Role, string> = {
  doctor: '/doctor',
  reception: '/reception',
  patient: '/portal',
};

export default function LoginPage() {
  const t = useTranslations('auth');
  const tApp = useTranslations('app');
  const { user, ready, login } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<Role>('doctor');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [accounts, setAccounts] = useState<Record<Role, DemoAccount[]>>({
    doctor: [],
    reception: [],
    patient: [],
  });

  // Demo store lives in localStorage → read after mount.
  useEffect(() => {
    const db = getDb();
    setAccounts({
      doctor: db.doctors
        .filter((d) => d.username && d.password)
        .map((d) => ({
          name: d.name, detail: d.specialty, username: d.username!, password: d.password!,
        })),
      reception: db.receptionists.map((r) => ({
        name: r.name, detail: 'Front desk', username: r.username, password: r.password,
      })),
      patient: db.patients.map((p) => ({
        name: p.name, detail: p.mrn, username: p.username, password: p.password,
      })),
    });
  }, []);

  // Already signed in → straight to the right home.
  useEffect(() => {
    if (ready && user) router.replace(HOME[user.role]);
  }, [ready, user, router]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const session = login(username, password);
    if (!session) {
      setError(true);
      return;
    }
    router.replace(HOME[session.role]);
  };

  const switchRole = (next: Role | null) => {
    if (!next) return;
    setRole(next);
    setUsername('');
    setPassword('');
    setError(false);
  };

  const fill = (a: DemoAccount) => {
    setUsername(a.username);
    setPassword(a.password);
    setError(false);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        background: (theme) =>
          `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 55%, ${theme.palette.primary.light} 100%)`,
      }}
    >
      <Box sx={{ position: 'fixed', top: 12, insetInlineEnd: 16, color: 'common.white' }}>
        <LanguageSwitcher />
      </Box>

      <Card sx={{ width: '100%', maxWidth: 440, p: { xs: 3, sm: 4 }, borderRadius: 3 }} elevation={10}>
        <Stack alignItems="center" spacing={1} sx={{ mb: 3 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
            <LocalHospitalIcon fontSize="large" />
          </Avatar>
          <Typography variant="h5" fontWeight={800} color="primary">
            {tApp('name')}
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            {t('subtitle')}
          </Typography>
        </Stack>

        <ToggleButtonGroup
          value={role}
          exclusive
          fullWidth
          onChange={(_, v: Role | null) => switchRole(v)}
          sx={{ mb: 3 }}
        >
          <ToggleButton value="doctor" sx={{ gap: 1, py: 1.2 }}>
            <MedicalServicesIcon fontSize="small" />
            {t('doctorLogin')}
          </ToggleButton>
          <ToggleButton value="reception" sx={{ gap: 1, py: 1.2 }}>
            <SupportAgentIcon fontSize="small" />
            {t('receptionLogin')}
          </ToggleButton>
          <ToggleButton value="patient" sx={{ gap: 1, py: 1.2 }}>
            <PersonIcon fontSize="small" />
            {t('patientLogin')}
          </ToggleButton>
        </ToggleButtonGroup>

        <form onSubmit={submit}>
          <Stack spacing={2}>
            <TextField
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(false); }}
              label={t('username')}
              autoComplete="username"
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start"><AccountCircleIcon /></InputAdornment>
                ),
              }}
            />
            <TextField
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(false); }}
              label={t('password')}
              type="password"
              autoComplete="current-password"
              fullWidth
              required
              InputProps={{
                startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>,
              }}
            />
            {error && <Alert severity="error">{t('loginError')}</Alert>}
            <Button type="submit" variant="contained" size="large" startIcon={<LoginIcon />}>
              {t('signIn')}
            </Button>
          </Stack>
        </form>

        <Divider sx={{ my: 3 }}>
          <Chip label={t('demoAccounts')} size="small" />
        </Divider>

        <Stack spacing={1}>
          {accounts[role].map((a) => (
            <Card key={a.username} variant="outlined">
              <CardActionArea onClick={() => fill(a)} sx={{ p: 1.25 }}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Avatar sx={{ width: 34, height: 34, bgcolor: role === 'patient' ? 'secondary.main' : 'primary.main' }}>
                    {role === 'doctor' ? (
                      <MedicalServicesIcon fontSize="small" />
                    ) : role === 'reception' ? (
                      <SupportAgentIcon fontSize="small" />
                    ) : (
                      <PersonIcon fontSize="small" />
                    )}
                  </Avatar>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>{a.name}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                      <LtrText>{a.detail}</LtrText>
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    <LtrText>{`${a.username} / ${a.password}`}</LtrText>
                  </Typography>
                </Stack>
              </CardActionArea>
            </Card>
          ))}
          <Typography variant="caption" color="text.secondary" align="center">
            {t('fillHint')}
          </Typography>
        </Stack>
      </Card>
    </Box>
  );
}
