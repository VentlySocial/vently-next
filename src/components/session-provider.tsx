"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { SessionPayload } from '@/lib/session';
import { UserDTO } from '@/dal/dto/user.dto';

interface SessionContextValue {
  session: SessionPayload | null;
  setSession: (session: SessionPayload | null) => void;
  user: UserDTO | null;
  setUser: (user: UserDTO | null) => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

interface SessionProviderProps {
  initialSession?: SessionPayload | null;
  initialUser?: UserDTO | null;
  children: ReactNode;
}

export function SessionProvider({ initialSession = null, initialUser = null, children }: SessionProviderProps) {
  const [session, setSession] = useState<SessionPayload | null>(initialSession);
  const [user, setUser] = useState<UserDTO | null>(initialUser);

  // Memoize setSession to avoid unnecessary re-renders
  const handleSetSession = useCallback((newSession: SessionPayload | null) => {
    setSession(newSession);
  }, []);

  return (
    <SessionContext.Provider value={{ session, setSession: handleSetSession, user, setUser }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
} 