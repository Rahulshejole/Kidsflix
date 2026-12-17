let token = "";

const configuredUrl = import.meta.env.VITE_BACKEND_URL?.trim().replace(/\/+$/, "") || "";
export const BACKEND_BASE_URL = configuredUrl.endsWith("/api") ? configuredUrl : configuredUrl + "/api";

export const setAuthToken = (t: string) => {
  token = t;
};

export const getAuthToken = () => token;

export const backendAPI = {
  verifyToken: async (idToken: string) => {
    if (!idToken.trim()) return false;

    try {
      const response = await fetch(`${BACKEND_BASE_URL}/auth/verify-token`, {
        method: "POST",
        signal: AbortSignal.timeout(12_000),
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        return false;
      }

      const data = (await response.json()) as { verified?: boolean };
      return data.verified === true;
    } catch (error) {
      console.warn("Backend token verification failed:", error);
      return false;
    }
  },
};