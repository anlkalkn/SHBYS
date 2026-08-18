'use client';

import { useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import {
  AppBar, Avatar, Box, Chip, Drawer, IconButton, List, ListItemButton, ListItemIcon,
  ListItemText, Toolbar, Tooltip, Typography, useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import StethoscopeIcon from '@mui/icons-material/MedicalServices';
import ScienceIcon from '@mui/icons-material/Science';
import RadiologyIcon from '@mui/icons-material/MonitorHeart';
import PharmacyIcon from '@mui/icons-material/Medication';
import BedIcon from '@mui/icons-material/Hotel';
import BillingIcon from '@mui/icons-material/ReceiptLong';
import ReportsIcon from '@mui/icons-material/Assessment';
import AdminIcon from '@mui/icons-material/AdminPanelSettings';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { useAuth } from '@/lib/demo/auth';
import LanguageSwitcher from './LanguageSwitcher';

const DRAWER_WIDTH = 264;

// Each item carries the permission it requires; the sidebar is filtered by the user's permissions.
const NAV = [
  { key: 'dashboard', href: '/dashboard', icon: DashboardIcon, perm: 'dashboard.view' },
  { key: 'myPatients', href: '/doctor', icon: AssignmentIndIcon, perm: 'clinical.write' },
  { key: 'patients', href: '/patients', icon: PeopleIcon, perm: 'patients.read' },
  { key: 'appointments', href: '/appointments', icon: EventIcon, perm: 'appointments.manage' },
  { key: 'clinical', href: '/clinical', icon: StethoscopeIcon, perm: 'clinical.write' },
  { key: 'laboratory', href: '/laboratory', icon: ScienceIcon, perm: 'lab.results.enter' },
  { key: 'radiology', href: '/radiology', icon: RadiologyIcon, perm: 'radiology.report' },
  { key: 'pharmacy', href: '/pharmacy', icon: PharmacyIcon, perm: 'pharmacy.dispense' },
  { key: 'admissions', href: '/admissions', icon: BedIcon, perm: 'admission.manage' },
  { key: 'billing', href: '/billing', icon: BillingIcon, perm: 'billing.manage' },
  { key: 'reports', href: '/reports', icon: ReportsIcon, perm: 'reports.view' },
  { key: 'administration', href: '/admin', icon: AdminIcon, perm: 'admin.users' },
] as const;

interface Props {
  children: ReactNode;
  // In a real app this comes from the authenticated user; defaulting to all for the scaffold.
  permissions?: string[];
}

export default function AppShell({ children, permissions }: Props) {
  const tNav = useTranslations('nav');
  const tApp = useTranslations('app');
  const tCommon = useTranslations('common');
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const items = NAV.filter((n) => !permissions || permissions.includes(n.perm));
  // Always anchor to the logical start ("left"); MUI's RTL theme mirrors it to the right
  // automatically. Flipping it ourselves would double-mirror and overlap the content.
  const anchor = 'left' as const;

  const drawer = (
    <Box role="navigation" sx={{ width: DRAWER_WIDTH }}>
      <Toolbar sx={{ gap: 1 }}>
        <Typography variant="h6" color="primary" fontWeight={800}>
          {tApp('name')}
        </Typography>
      </Toolbar>
      <List sx={{ px: 1 }}>
        {items.map(({ key, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <ListItemButton
              key={key}
              component={Link}
              href={href}
              selected={active}
              onClick={() => setMobileOpen(false)}
              sx={{ mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: active ? 'primary.main' : 'inherit' }}>
                <Icon />
              </ListItemIcon>
              <ListItemText primary={tNav(key)} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Navigation rail reserves its width in the flex flow (symmetric in LTR & RTL). */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        {isDesktop ? (
          <Drawer
            variant="permanent"
            anchor={anchor}
            open
            sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', borderColor: 'divider' } }}
          >
            {drawer}
          </Drawer>
        ) : (
          <Drawer
            variant="temporary"
            anchor={anchor}
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}
          >
            {drawer}
          </Drawer>
        )}
      </Box>

      {/* Content column: sticky topbar + scrollable main. No physical offsets → no RTL math. */}
      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Toolbar sx={{ gap: 1 }}>
            <IconButton
              edge="start"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: 'none' } }}
              aria-label="menu"
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="subtitle1" sx={{ flexGrow: 1 }} color="text.secondary">
              {tApp('tagline')}
            </Typography>
            {user && (
              <Chip
                avatar={<Avatar>{user.name.replace('Dr. ', '').charAt(0)}</Avatar>}
                label={user.name}
                variant="outlined"
                sx={{ display: { xs: 'none', sm: 'flex' } }}
              />
            )}
            <LanguageSwitcher />
            {user && (
              <Tooltip title={tCommon('logout')}>
                <IconButton onClick={handleLogout} aria-label={tCommon('logout')}>
                  <LogoutIcon />
                </IconButton>
              </Tooltip>
            )}
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
