"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface GuestContextValue {
  guestName: string;
  isInvitationOpened: boolean;
  isScrollLocked: boolean;
  openInvitation: () => void;
  setScrollLockEnabled: (locked: boolean) => void;
}

const GuestContext = createContext<GuestContextValue | null>(null);

interface GuestProviderProps {
  initialGuestName: string;
  defaultScrollLocked?: boolean;
  children: ReactNode;
}

/**
 * Holds the sanitized guest name from `?to=` along with cover unlock state and
 * synchronized `document.body[data-scroll-locked]` management.
 */
export function GuestProvider({
  initialGuestName,
  defaultScrollLocked = false,
  children,
}: GuestProviderProps) {
  const [isInvitationOpened, setIsInvitationOpened] = useState(
    !defaultScrollLocked
  );
  const [isScrollLocked, setIsScrollLocked] = useState(defaultScrollLocked);

  const openInvitation = useCallback(() => {
    setIsInvitationOpened(true);
    setIsScrollLocked(false);
  }, []);

  const setScrollLockEnabled = useCallback((locked: boolean) => {
    setIsScrollLocked(locked);
    if (locked) {
      setIsInvitationOpened(false);
    }
  }, []);

  useEffect(() => {
    const body = document.body;
    if (isScrollLocked && !isInvitationOpened) {
      body.setAttribute("data-scroll-locked", "true");
    } else {
      body.removeAttribute("data-scroll-locked");
    }

    return () => {
      body.removeAttribute("data-scroll-locked");
    };
  }, [isScrollLocked, isInvitationOpened]);

  const value = useMemo<GuestContextValue>(
    () => ({
      guestName: initialGuestName,
      isInvitationOpened,
      isScrollLocked: isScrollLocked && !isInvitationOpened,
      openInvitation,
      setScrollLockEnabled,
    }),
    [
      initialGuestName,
      isInvitationOpened,
      isScrollLocked,
      openInvitation,
      setScrollLockEnabled,
    ]
  );

  return (
    <GuestContext.Provider value={value}>{children}</GuestContext.Provider>
  );
}

/**
 * Consumes GuestContext inside client components. Throws if used outside GuestProvider.
 */
export function useGuest(): GuestContextValue {
  const ctx = useContext(GuestContext);
  if (!ctx) {
    throw new Error("useGuest must be used within a GuestProvider");
  }
  return ctx;
}
