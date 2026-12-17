import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";

import { auth } from "./config";
import { backendAPI, setAuthToken } from "@/api/backend";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  available: boolean;
  error: string | null;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const messages: Record<string, string> = {
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/user-not-found": "The email or password is incorrect.",
  "auth/email-already-in-use": "This email is already registered.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/network-request-failed": "Could not reach the sign-in service. Check your connection and try again.",
  "auth/operation-not-allowed": "This sign-in method is unavailable.",
  "auth/unauthorized-domain": "Sign-in is unavailable on this site address.",
  "auth/popup-closed-by-user": "The Google sign-in window was closed.",
  "auth/popup-blocked": "Allow the sign-in popup and try again.",
  "auth/too-many-requests": "Too many sign-in attempts. Try again later.",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    let revision = 0;
    const unsubscribe = onIdTokenChanged(auth, (currentUser) => {
      const currentRevision = ++revision;
      setUser(currentUser);
      setLoading(false);
      setAuthToken("");
      if (!currentUser) return;

      void currentUser.getIdToken().then((idToken) => {
        if (revision !== currentRevision) return;
        setAuthToken(idToken);
        void backendAPI.verifyToken(idToken);
      }).catch(() => {
        if (revision === currentRevision) setAuthToken("");
      });
    });

    return () => {
      revision++;
      unsubscribe();
    };
  }, []);

  async function runAuth(action: (configuredAuth: NonNullable<typeof auth>) => Promise<unknown>) {
    setError(null);
    if (!auth) throw new Error("Sign-in is unavailable until Firebase is configured.");

    try {
      await action(auth);
    } catch (cause) {
      const code = (cause as { code?: string } | null)?.code ?? "";
      const message = messages[code] ?? "Authentication failed. Please try again.";
      setError(message);
      throw new Error(message);
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      available: Boolean(auth),
      error,
      signup: (email, password, displayName) => runAuth(async (configuredAuth) => {
        const { user: newUser } = await createUserWithEmailAndPassword(configuredAuth, email, password);
        await updateProfile(newUser, { displayName });
      }),
      login: (email, password) => runAuth((configuredAuth) =>
        signInWithEmailAndPassword(configuredAuth, email, password)
      ),
      loginWithGoogle: () => runAuth((configuredAuth) =>
        signInWithPopup(configuredAuth, new GoogleAuthProvider())
      ),
      logout: () => runAuth((configuredAuth) => signOut(configuredAuth)),
      clearError: () => setError(null),
      getIdToken: async () => user ? user.getIdToken().catch(() => null) : null,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
