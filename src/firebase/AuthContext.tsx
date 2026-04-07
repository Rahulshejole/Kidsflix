import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth';
import { auth } from './config';
import { initializeUserWatchlist } from './watchlist';
import { setAuthToken, backendAPI } from '@/api/backend';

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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          // Get ID token and set in backend API
          const idToken = await currentUser.getIdToken();
          setAuthToken(idToken);

          // Initialize user watchlist in Firestore (non-blocking)
          try {
            await initializeUserWatchlist(currentUser);
          } catch (watchlistErr) {
            console.warn('Watchlist initialization failed (non-blocking):', watchlistErr);
          }

          // Verify token with backend (non-blocking - backend might not be running)
          try {
            await backendAPI.verifyToken(idToken);
          } catch (tokenErr) {
            console.warn('Backend token verification failed (non-blocking):', tokenErr);
          }
        } catch (err) {
          console.error('Error setting up auth:', err);
        }
      } else {
        // Clear auth token when user logs out
        setAuthToken('');
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Signup with email and password
  const signup = async (email: string, password: string, displayName: string) => {
    try {
      setError(null);
      setLoading(true);

      // Create user account
      const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);

      // Update profile with display name
      await updateProfile(newUser, { displayName });

      // Initialize watchlist
      await initializeUserWatchlist(newUser);

      setUser(newUser);
    } catch (err: any) {
      const message = err.message || 'Failed to sign up';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // Login with email and password
  const login = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);

      const { user: loginUser } = await signInWithEmailAndPassword(auth, email, password);
      setUser(loginUser);
    } catch (err: any) {
      const message = err.message || 'Failed to sign in';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      setError(null);
      setLoading(true);

      await signOut(auth);
      setUser(null);
      setAuthToken('');
    } catch (err: any) {
      const message = err.message || 'Failed to sign out';
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // Get ID token for backend requests
  const getIdToken = async (): Promise<string | null> => {
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch (err) {
      console.error('Error getting ID token:', err);
      return null;
    }
  };

  const clearError = () => setError(null);

  const value: AuthContextType = {
    user,
    loading,
    error,
    signup,
    login,
    logout,
    clearError,
    getIdToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to use authentication context
 * @returns Auth context with user, loading, error, and auth methods
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
