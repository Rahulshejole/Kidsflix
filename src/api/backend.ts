import axios, { AxiosInstance } from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

/**
 * Axios instance for backend API calls
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Add authorization header with Firebase token
 */
export const setAuthToken = (token: string) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

/**
 * Backend API Client
 */
export const backendAPI = {
  // TMDB Proxy Endpoints

  /**
   * Get Indian kids movies
   */
  getKidsMovies: async (page: number = 1) => {
    try {
      const response = await apiClient.get('/tmdb/kids-movies', { params: { page } });
      return response.data;
    } catch (error) {
      console.error('Error fetching kids movies:', error);
      throw error;
    }
  },

  /**
   * Get movies by age category
   */
  getMoviesByAge: async (age: '5+' | '7+' | '13+', page: number = 1) => {
    try {
      const response = await apiClient.get('/tmdb/movies-by-age', { params: { age, page } });
      return response.data;
    } catch (error) {
      console.error('Error fetching movies by age:', error);
      throw error;
    }
  },

  /**
   * Search movies
   */
  searchMovies: async (query: string, page: number = 1) => {
    try {
      const response = await apiClient.get('/tmdb/search', { params: { q: query, page } });
      return response.data;
    } catch (error) {
      console.error('Error searching movies:', error);
      throw error;
    }
  },

  /**
   * Get movie details with videos, reviews, recommendations
   */
  getMovieDetails: async (movieId: number) => {
    try {
      const response = await apiClient.get(`/tmdb/movie/${movieId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching movie details:', error);
      throw error;
    }
  },

  /**
   * Get similar movies recommendations
   */
  getRecommendations: async (movieId: number, count: number = 6) => {
    try {
      const response = await apiClient.get(`/tmdb/recommendations/${movieId}`, {
        params: { count },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      throw error;
    }
  },

  /**
   * Get trending movies
   */
  getTrendingMovies: async (timeWindow: string = 'week') => {
    try {
      const response = await apiClient.get('/tmdb/trending', { params: { timeWindow } });
      return response.data;
    } catch (error) {
      console.error('Error fetching trending movies:', error);
      throw error;
    }
  },

  // Recommendation Engine Endpoints

  /**
   * Get AI-powered personalized recommendations
   */
  getPersonalizedRecommendations: async (
    watchlistIds: number[],
    availableMovieIds: number[],
    count: number = 10
  ) => {
    try {
      const response = await apiClient.post('/recommendations/personalized', {
        watchlistIds,
        availableMovieIds,
        count,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching personalized recommendations:', error);
      throw error;
    }
  },

  /**
   * Get similar movies using recommendation engine
   */
  getSimilarMovies: async (movieId: number, count: number = 6) => {
    try {
      const response = await apiClient.get(`/recommendations/similar/${movieId}`, {
        params: { count },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching similar movies:', error);
      throw error;
    }
  },

  /**
   * Get batch recommendations for multiple movies
   */
  getBatchRecommendations: async (ids: number[], count: number = 5) => {
    try {
      const response = await apiClient.get('/recommendations/batch', {
        params: { ids: ids.join(','), count },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching batch recommendations:', error);
      throw error;
    }
  },

  // Auth Endpoints

  /**
   * Verify Firebase ID token with backend
   */
  verifyToken: async (idToken: string) => {
    try {
      const response = await apiClient.post('/auth/verify-token', { idToken });
      return response.data;
    } catch (error) {
      console.warn('Backend token verification skipped:', error);
      // Don't throw - backend might not be running
      return { verified: false };
    }
  },

  /**
   * Get user profile from backend
   */
  getUserProfile: async () => {
    try {
      const response = await apiClient.get('/auth/profile');
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  /**
   * Update user profile
   */
  updateUserProfile: async (displayName: string, photoURL?: string) => {
    try {
      const response = await apiClient.put('/auth/profile', { displayName, photoURL });
      return response.data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  /**
   * Check backend health
   */
  healthCheck: async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/health`);
      return response.data;
    } catch (error) {
      console.warn('Backend health check failed:', error);
      return { status: 'unavailable' };
    }
  },
};

export default apiClient;
