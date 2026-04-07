import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  CollectionReference,
  DocumentReference,
} from 'firebase/firestore';
import { db } from './config';
import { User } from 'firebase/auth';

/**
 * Firestore Watchlist Management
 * Stores and retrieves user watchlist from Firestore
 */

interface WatchlistItem {
  movieId: number;
  title: string;
  poster: string;
  addedAt: string;
}

interface UserWatchlist {
  userId: string;
  movies: WatchlistItem[];
  updatedAt: string;
}

/**
 * Initialize watchlist document for user if it doesn't exist
 */
export const initializeUserWatchlist = async (user: User): Promise<void> => {
  if (!user) return;

  const watchlistRef: DocumentReference = doc(db, 'watchlists', user.uid);
  const watchlistDoc = await getDoc(watchlistRef);

  if (!watchlistDoc.exists()) {
    await setDoc(watchlistRef, {
      userId: user.uid,
      movies: [],
      updatedAt: new Date().toISOString(),
    });
  }
};

/**
 * Get user's watchlist from Firestore
 */
export const getUserWatchlist = async (user: User | null): Promise<WatchlistItem[]> => {
  if (!user) return [];

  try {
    const watchlistRef: DocumentReference = doc(db, 'watchlists', user.uid);
    const watchlistDoc = await getDoc(watchlistRef);

    if (watchlistDoc.exists()) {
      const data = watchlistDoc.data() as UserWatchlist;
      return data.movies || [];
    }
    return [];
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    return [];
  }
};

/**
 * Add movie to user's watchlist
 */
export const addMovieToWatchlist = async (
  user: User | null,
  movieId: number,
  title: string,
  poster: string
): Promise<void> => {
  if (!user) throw new Error('User not authenticated');

  try {
    const watchlistRef: DocumentReference = doc(db, 'watchlists', user.uid);

    const newItem: WatchlistItem = {
      movieId,
      title,
      poster,
      addedAt: new Date().toISOString(),
    };

    await updateDoc(watchlistRef, {
      movies: arrayUnion(newItem),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    throw new Error('Failed to add movie to watchlist');
  }
};

/**
 * Remove movie from user's watchlist
 */
export const removeMovieFromWatchlist = async (
  user: User | null,
  movieId: number
): Promise<void> => {
  if (!user) throw new Error('User not authenticated');

  try {
    const watchlistRef: DocumentReference = doc(db, 'watchlists', user.uid);
    const watchlistDoc = await getDoc(watchlistRef);

    if (watchlistDoc.exists()) {
      const data = watchlistDoc.data() as UserWatchlist;
      const itemToRemove = data.movies.find((item) => item.movieId === movieId);

      if (itemToRemove) {
        await updateDoc(watchlistRef, {
          movies: arrayRemove(itemToRemove),
          updatedAt: new Date().toISOString(),
        });
      }
    }
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    throw new Error('Failed to remove movie from watchlist');
  }
};

/**
 * Check if movie is in user's watchlist
 */
export const isMovieInWatchlist = async (
  user: User | null,
  movieId: number
): Promise<boolean> => {
  if (!user) return false;

  try {
    const watchlist = await getUserWatchlist(user);
    return watchlist.some((item) => item.movieId === movieId);
  } catch (error) {
    console.error('Error checking watchlist:', error);
    return false;
  }
};

/**
 * Clear user's entire watchlist
 */
export const clearUserWatchlist = async (user: User | null): Promise<void> => {
  if (!user) throw new Error('User not authenticated');

  try {
    const watchlistRef: DocumentReference = doc(db, 'watchlists', user.uid);
    await setDoc(watchlistRef, {
      userId: user.uid,
      movies: [],
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error clearing watchlist:', error);
    throw new Error('Failed to clear watchlist');
  }
};
