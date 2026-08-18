import type { ReactNode } from 'react';
import AppShell from '@/components/layout/AppShell';
import RequireRole from '@/components/auth/RequireRole';

// The hospital application (staff side). Only signed-in doctors may enter;
// patients use the separate /portal area.
export default function AppGroupLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="doctor">
      <AppShell>{children}</AppShell>
    </RequireRole>
  );
}
