'use client';

import { useEffect, type ReactNode } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useRouter } from '@/i18n/routing';
import { useAuth, type SessionUser } from '@/lib/demo/auth';

interface Props {
  role: SessionUser['role'];
  children: ReactNode;
}

/** Client-side route guard: renders children only for the given role, else → /login. */
export default function RequireRole({ role, children }: Props) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && (!user || user.role !== role)) router.replace('/login');
  }, [ready, user, role, router]);

  if (!ready || !user || user.role !== role) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  return <>{children}</>;
}
