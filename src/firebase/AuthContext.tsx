import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";

import { auth } from "./config";
import { backendAPI, setAuthToken } from "@/api/backend";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function syncUserSession(currentUser: User) {
  try {
    const idToken = await currentUser.getIdToken();
    setAuthToken(idToken);

    backendAPI.verifyToken(idToken).catch((error) => {
      console.warn("Backend token verification failed:", error);
    });
  } catch (error) {
    console.warn("Auth session sync failed:", error);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!mounted) return;

      setUser(currentUser);

      if (currentUser) {
        await syncUserSession(currentUser);
      } else {
        setAuthToken("");
      }

      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signup = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    try {
      setError(null);
      setLoading(true);

      const { user: newUser } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(newUser, { displayName });
      await syncUserSession(newUser);

      setUser(newUser);
    } catch (err: any) {
      const message = err?.message || "Failed to sign up";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);

      const { user: loginUser } = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      await syncUserSession(loginUser);
      setUser(loginUser);
    } catch (err: any) {
      const message = err?.message || "Failed to sign in";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setError(null);
      setLoading(true);

      await signOut(auth);
      setUser(null);
      setAuthToken("");
    } catch (err: any) {
      const message = err?.message || "Failed to sign out";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!user) return null;

    try {
      return await user.getIdToken();
    } catch (error) {
      console.error("Error getting ID token:", error);
      return null;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        signup,
        login,
        logout,
        clearError,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};