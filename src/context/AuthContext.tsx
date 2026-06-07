'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export interface AuthUser {
  name: string;
  email: string;
}

interface StoredUser extends AuthUser {
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthLoaded: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const SESSION_KEY = 'ecommerce_user';
const USERS_KEY = 'ecommerce_users';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as AuthUser);
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    setIsAuthLoaded(true);
  }, []);

  const persistSession = (sessionUser: AuthUser | null) => {
    if (sessionUser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    setUser(sessionUser);
  };

  const login = useCallback(async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getStoredUsers();
    const match = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password,
    );

    if (!match) {
      return { ok: false, error: 'Invalid email or password.' };
    }

    persistSession({ name: match.name, email: match.email });
    return { ok: true };
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const users = getStoredUsers();

      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const newUser: StoredUser = {
        name: name.trim(),
        email: normalizedEmail,
        password,
      };
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
      persistSession({ name: newUser.name, email: newUser.email });
      return { ok: true };
    },
    [],
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAuthLoaded,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
