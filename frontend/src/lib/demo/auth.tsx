'use client';

// Demo authentication for the presentation build.
// Sessions are stored in localStorage; credentials are checked against the demo store.
// In production this is replaced by JWT auth against the ASP.NET Core API.

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from 'react';
import { getDb } from './store';

export type SessionUser =
  | { role: 'doctor'; id: string; name: string; specialty: string }
  | { role: 'patient'; id: string; name: string; mrn: string }
  | { role: 'reception'; id: string; name: string };

interface AuthContextValue {
  /** null until `ready` — then either the session user or null when signed out. */
  user: SessionUser | null;
  /** false during the first client render (localStorage not read yet). */
  ready: boolean;
  login: (username: string, password: string) => SessionUser | null;
  logout: () => void;
}

const SESSION_KEY = 'shbys-demo-session-v1';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  // Restore the session after mount (SSR-safe).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as SessionUser);
    } catch {
      /* ignore corrupted session */
    }
    setReady(true);
  }, []);

  const login = useCallback((username: string, password: string): SessionUser | null => {
    const db = getDb();
    const u = username.trim().toLowerCase();

    const doctor = db.doctors.find((d) => d.username === u && d.password === password);
    if (doctor) {
      const session: SessionUser = {
        role: 'doctor', id: doctor.id, name: doctor.name, specialty: doctor.specialty,
      };
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setUser(session);
      return session;
    }

    const receptionist = db.receptionists.find((r) => r.username === u && r.password === password);
    if (receptionist) {
      const session: SessionUser = { role: 'reception', id: receptionist.id, name: receptionist.name };
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setUser(session);
      return session;
    }

    const patient = db.patients.find((p) => p.username === u && p.password === password);
    if (patient) {
      const session: SessionUser = {
        role: 'patient', id: patient.id, name: patient.name, mrn: patient.mrn,
      };
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      setUser(session);
      return session;
    }

    return null;
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
