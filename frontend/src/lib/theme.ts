'use client';

import { createTheme, type Theme } from '@mui/material/styles';
import type { Direction } from './direction';

// Healthcare palette: calm teal/blue, clear status semantics, high readability.
const fontStackByDir = (direction: Direction) =>
  direction === 'rtl'
    ? '"Vazirmatn", "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif'
    : '"Inter", "Roboto", "Segoe UI", Arial, sans-serif';

/**
 * Builds the MUI theme for the active direction. MUI reads `direction` to mirror
 * components (Drawer side, Tabs, Stepper, Tables, icons) automatically.
 */
export const createAppTheme = (direction: Direction): Theme =>
  createTheme({
    direction,
    palette: {
      mode: 'light',
      primary: { main: '#0F766E', light: '#14B8A6', dark: '#0B5C56', contrastText: '#fff' }, // teal
      secondary: { main: '#1E40AF' }, // deep blue
      success: { main: '#16A34A' },
      warning: { main: '#D97706' },
      error: { main: '#DC2626' },
      background: { default: '#F4F7F9', paper: '#FFFFFF' },
      text: { primary: '#0F172A', secondary: '#475569' },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: fontStackByDir(direction),
      // Comfortable line-height aids Arabic-script readability.
      body1: { lineHeight: 1.7 },
      button: { textTransform: 'none', fontWeight: 600 },
      h4: { fontWeight: 700 },
      h6: { fontWeight: 700 },
    },
    components: {
      // Larger, touch-friendly defaults for non-technical healthcare users.
      MuiButton: { defaultProps: { size: 'large', disableElevation: true } },
      MuiTextField: { defaultProps: { size: 'medium', fullWidth: true } },
      MuiCard: { styleOverrides: { root: { borderRadius: 16, border: '1px solid #E2E8F0' } } },
      MuiPaper: { defaultProps: { elevation: 0 } },
      MuiListItemButton: { styleOverrides: { root: { borderRadius: 10, minHeight: 48 } } },
    },
  });
