// Who is signed in, for the whole app: asked from the server at start, updated on sign-in and sign-out, and
// ended when the server no longer accepts the session. Screens read it with useSession() (or useMe() behind
// the sign-in guard).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { http } from '@/core/services';
import { clearSystemCookies } from '@/core/session/sessionPlatform';
import { authApi } from './index';
import type { Who } from './types';

export type WhoState = Who | { state: 'loading' } | { state: 'offline' };

export interface Session {
  who: WhoState;
  /** Ask the server again who is signed in. */
  refresh: () => Promise<void>;
  setWho: (w: Who) => void;
  signOut: () => Promise<void>;
}

const SessionCtx = createContext<Session | null>(null);

export function useSession(): Session {
  const s = useContext(SessionCtx);
  if (!s) throw new Error('useSession outside SessionProvider');
  return s;
}

/** The signed-in member. Only for screens behind the sign-in guard. */
export const useMe = () => { const w = useSession().who; if (w.state !== 'verified') throw new Error('not signed in'); return w; };

export function SessionProvider({ children }: { children: ReactNode }) {
  const [who, setWhoRaw] = useState<WhoState>({ state: 'loading' });
  // every change of who is signed in gets a number, so an answer that was asked for before a newer change is dropped
  const turn = useRef(0);
  const settled = useRef(false);
  const setWhoState = useCallback((w: WhoState) => { turn.current++; settled.current = w.state !== 'loading' && w.state !== 'offline'; setWhoRaw(w); }, []);

  const refresh = useCallback(async () => {
    const mine = turn.current;
    try {
      const w = await authApi.who();
      if (mine !== turn.current) return; // signed in or out meanwhile
      if (w.state === 'none') await http.forget(); // a stored session the server no longer knows
      setWhoState(w);
    } catch {
      // No answer, or a server fault: nothing is known about the session, so nobody is signed out for it.
      // Before the first answer this shows the retry screen; afterwards the screen in use stays.
      if (mine === turn.current && !settled.current) setWhoState({ state: 'offline' });
    }
  }, [setWhoState]);
  useEffect(() => {
    clearSystemCookies();
    void refresh();
    return http.onSignedOut(() => setWhoState({ state: 'none', deviceAnalyses: 0, mailAvailable: true }));
  }, [refresh, setWhoState]);

  const value = useMemo<Session>(() => ({
    who, refresh,
    setWho: (w) => setWhoState(w),
    signOut: async () => {
      try { await authApi.logout(); } catch { /* offline: the device still forgets the session */ }
      await http.forget();
      setWhoState({ state: 'none', deviceAnalyses: 0, mailAvailable: true });
    },
  }), [who, refresh, setWhoState]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
