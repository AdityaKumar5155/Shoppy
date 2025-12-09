import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authApi, type User } from "../api/client";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  loginCustomer: (email: string, password: string) => Promise<void>;
  loginSeller: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

const ACCESS_KEY = "shoppy_access";
const REFRESH_KEY = "shoppy_refresh";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    localStorage.getItem(ACCESS_KEY)
  );
  const [refreshToken, setRefreshToken] = useState<string | null>(
    localStorage.getItem(REFRESH_KEY)
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      if (accessToken) {
        try {
          const me = await authApi.me(accessToken);
          setUser(me);
        } catch {
          // token invalid/expired
          setUser(null);
          setAccessToken(null);
          setRefreshToken(null);
          localStorage.removeItem(ACCESS_KEY);
          localStorage.removeItem(REFRESH_KEY);
        }
      }
      setLoading(false);
    };
    void init();
  }, []); // run once

  const handleLogin = async (path: "/users/login/" | "/users/seller/login/", email: string, password: string) => {
    const res = await authApi.login(path, { email, password });
    setUser(res.user);
    setAccessToken(res.access);
    setRefreshToken(res.refresh);
    localStorage.setItem(ACCESS_KEY, res.access);
    localStorage.setItem(REFRESH_KEY, res.refresh);
  };

  const loginCustomer = (email: string, password: string) =>
    handleLogin("/users/login/", email, password);

  const loginSeller = (email: string, password: string) =>
    handleLogin("/users/seller/login/", email, password);

  const logout = async () => {
    if (accessToken && refreshToken) {
      try {
        await authApi.logout(accessToken, refreshToken);
      } catch {
        // ignore
      }
    }
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  };

  const value: AuthState = {
    user,
    accessToken,
    refreshToken,
    loading,
    loginCustomer,
    loginSeller,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
