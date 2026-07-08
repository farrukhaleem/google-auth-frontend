"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import * as api from "@/lib/api";
import {
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth,
} from "@/lib/auth-storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredAuth();
    setToken(stored.token);
    setUser(stored.user);
    setLoading(false);
  }, []);

  const persistSession = (accessToken, nextUser) => {
    setStoredAuth(accessToken, nextUser);
    setToken(accessToken);
    setUser(nextUser);
  };

  const signup = useCallback(async (payload) => {
    const data = await api.signup(payload);
    persistSession(data.access_token, data.user);
    return data;
  }, []);

  const login = useCallback(async (payload) => {
    const data = await api.signin(payload);
    persistSession(data.access_token, data.user);
    return data;
  }, []);

  const loginWithGoogle = useCallback(async (idToken) => {
    const data = await api.signInWithGoogle(idToken);
    persistSession(data.access_token, data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
    router.push("/login");
  }, [router]);

  const fetchProfile = useCallback(async () => {
    const { token: storedToken } = getStoredAuth();

    if (!storedToken) {
      throw new Error("Not authenticated");
    }

    const profile = await api.getProfile(storedToken);
    setUser(profile);
    setStoredAuth(storedToken, profile);
    return profile;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const { token: storedToken } = getStoredAuth();

    if (!storedToken) {
      throw new Error("Not authenticated");
    }

    const profile = await api.updateProfile(storedToken, payload);
    setUser(profile);
    setStoredAuth(storedToken, profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      signup,
      login,
      loginWithGoogle,
      logout,
      fetchProfile,
      updateProfile,
    }),
    [user, token, loading, signup, login, loginWithGoogle, logout, fetchProfile, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
