'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { SessionPayload } from '@/lib/session/common-session';
import { UserDTO } from '@/dal/dto/user.dto';
import { OrganizationDTO } from '@/dal/dto/organization.dto';
import { OrganizationRole } from '@/dal/dto/user.dto';

interface SessionContextValue {
  session: SessionPayload | null;
  setSession: (session: SessionPayload | null) => void;
  user: UserDTO | null;
  setUser: (user: UserDTO | null) => void;
  organization: OrganizationDTO | null;
  setOrganization: (organization: OrganizationDTO | null) => void;
  organizationRole: OrganizationRole;
  setOrganizationRole: (organizationRole: OrganizationRole) => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(
  undefined
);

interface SessionProviderProps {
  initialSession?: SessionPayload | null;
  initialUser?: UserDTO | null;
  initialOrganization?: OrganizationDTO | null;
  initialOrganizationRole?: OrganizationRole;
  children: ReactNode;
}

export function SessionProvider({
  initialSession = null,
  initialUser = null,
  initialOrganization = null,
  initialOrganizationRole = OrganizationRole.NONE,
  children,
}: SessionProviderProps) {
  const [session, setSession] = useState<SessionPayload | null>(initialSession);
  const [user, setUser] = useState<UserDTO | null>(initialUser);
  const [organization, setOrganization] = useState<OrganizationDTO | null>(
    initialOrganization
  );
  const [organizationRole, setOrganizationRole] = useState<OrganizationRole>(initialOrganizationRole);

  // Memoize setSession to avoid unnecessary re-renders
  const handleSetSession = useCallback((newSession: SessionPayload | null) => {
    setSession(newSession);
  }, []);

  return (
    <SessionContext.Provider
      value={{
        session,
        setSession: handleSetSession,
        user,
        setUser,
        organization,
        setOrganization,
        organizationRole,
        setOrganizationRole,
      }}>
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
