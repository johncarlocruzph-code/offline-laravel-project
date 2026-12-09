import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import * as api from '../services/api';

type Session = { user: api.AuthUser; token: string };

type AuthContextValue = {
  user: api.AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const SESSION_KEY = 'session';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the saved login when the app opens
  useEffect(() => {
    async function restoreSession() {
      try {
        const saved = await SecureStore.getItemAsync(SESSION_KEY);
        if (saved) {
          setSession(JSON.parse(saved) as Session);
        }
      } finally {
        setLoading(false);
      }
    }

    void restoreSession();
  }, []);

  async function saveSession(next: Session) {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(next));
    setSession(next);
  }

  async function login(email: string, password: string) {
    await saveSession(await api.login(email, password));
  }

  async function register(name: string, email: string, password: string) {
    await saveSession(await api.register(name, email, password));
  }

  async function logout() {
    try {
      await api.apiRequest('/logout', 'POST', undefined, session?.token);
    } catch {
      // The saved login is removed from the phone anyway
    }
    await SecureStore.deleteItemAsync(SESSION_KEY);
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        loading,
        login,
        register,
        logout,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}