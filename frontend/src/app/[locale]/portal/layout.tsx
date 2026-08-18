'use client';

import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import {
  AppBar, Avatar, Box, Chip, Container, IconButton, Toolbar, Tooltip, Typography,
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LogoutIcon from '@mui/icons-material/Logout';
import RequireRole from '@/components/auth/RequireRole';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/lib/demo/auth';

function PortalShell({ children }: { children: ReactNode }) {
  const t = useTranslations('portal');
  const c = useTranslations('common');
  const tApp = useTranslations('app');
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <LocalHospitalIcon />
          <Typography variant="h6" fontWeight={800} sx={{ flexGrow: 1 }}>
            {tApp('name')} — {t('title')}
          </Typography>
          {user && (
            <Chip
              avatar={<Avatar>{user.name.charAt(0)}</Avatar>}
              label={user.name}
              sx={{
                display: { xs: 'none', sm: 'flex' },
                color: 'inherit',
                bgcolor: 'rgba(255,255,255,0.15)',
              }}
            />
          )}
          <LanguageSwitcher />
          <Tooltip title={c('logout')}>
            <IconButton color="inherit" onClick={handleLogout} aria-label={c('logout')}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" sx={{ py: { xs: 2, md: 4 } }}>
        {children}
      </Container>
    </Box>
  );
}

/** Patient-facing portal: a deliberately simple, phone-friendly shell. */
export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="patient">
      <PortalShell>{children}</PortalShell>
    </RequireRole>
  );
}
