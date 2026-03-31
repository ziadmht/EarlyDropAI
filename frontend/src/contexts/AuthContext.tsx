import React, { createContext, useContext, useState, useCallback } from "react";
import type { UserRole } from "@/types";
import { api, setToken, clearToken } from "@/lib/api";

interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem("earlydrop_user");
      if (!saved) return null;
      return JSON.parse(saved);
    } catch (e) {
      console.error("Auth: error parsing saved user", e);
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const response: any = await api.login(email, password);
      const userData: AuthUser = {
        id: response.id,
        email: response.email,
        full_name: response.full_name,
        role: response.role,
      };
      setToken(response.access_token);
      localStorage.setItem("earlydrop_user", JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err: any) {
      console.error("Auth: login error", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem("earlydrop_user");
    setUser(null);
  }, []);

  try {
    return (
      <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, loading }}>
        {children}
      </AuthContext.Provider>
    );
  } catch (error) {
    console.error("Auth: Provider render error", error);
    return <div>Une erreur critique d'authentification est survenue.</div>;
  }
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    // Pendant le hot reload, retourner un état par défaut
    console.warn("useAuth called outside AuthProvider - returning default state");
    return {
      user: null,
      isAuthenticated: false,
      login: async () => { throw new Error("AuthProvider not available"); },
      logout: () => {},
      loading: false
    };
  }
  return ctx;
}
