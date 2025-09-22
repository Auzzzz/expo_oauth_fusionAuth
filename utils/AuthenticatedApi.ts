import AsyncStorage from '@react-native-async-storage/async-storage';
import { FUSION_AUTH_CONFIG } from '../constants/auth';

// Storage keys
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
};

/**
 * Utility class for making authenticated API calls
 */
export class AuthenticatedApi {
  private static async getAccessToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  private static async refreshAccessToken(): Promise<string | null> {
    try {
      const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${FUSION_AUTH_CONFIG.baseUrl}${FUSION_AUTH_CONFIG.tokenEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: FUSION_AUTH_CONFIG.clientId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh token');
      }

      const data = await response.json();
      
      // Store new tokens
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access_token);
      if (data.refresh_token) {
        await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
      }

      return data.access_token;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Clear stored tokens if refresh fails
      await AsyncStorage.multiRemove([STORAGE_KEYS.ACCESS_TOKEN, STORAGE_KEYS.REFRESH_TOKEN]);
      throw error;
    }
  }

  /**
   * Make an authenticated API call
   * @param url - The API endpoint URL
   * @param options - Fetch options
   * @param retryOnUnauthorized - Whether to retry with refreshed token on 401
   */
  public static async fetch(
    url: string,
    options: RequestInit = {},
    retryOnUnauthorized: boolean = true
  ): Promise<Response> {
    let accessToken = await this.getAccessToken();

    if (!accessToken) {
      throw new Error('No access token available');
    }

    // Add authorization header
    const headers = {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // If we get 401 and haven't retried yet, try to refresh token
    if (response.status === 401 && retryOnUnauthorized) {
      try {
        accessToken = await this.refreshAccessToken();
        
        // Retry the request with new token
        return await this.fetch(url, options, false);
      } catch (refreshError) {
        // If refresh fails, throw the original response
        throw new Error('Authentication failed');
      }
    }

    return response;
  }

  /**
   * Make an authenticated GET request
   */
  public static async get(url: string): Promise<Response> {
    return this.fetch(url, { method: 'GET' });
  }

  /**
   * Make an authenticated POST request
   */
  public static async post(url: string, data: any): Promise<Response> {
    return this.fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  }

  /**
   * Make an authenticated PUT request
   */
  public static async put(url: string, data: any): Promise<Response> {
    return this.fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  }

  /**
   * Make an authenticated DELETE request
   */
  public static async delete(url: string): Promise<Response> {
    return this.fetch(url, { method: 'DELETE' });
  }
}

/**
 * Hook for making authenticated API calls in React components
 */
export function useAuthenticatedApi() {
  return {
    get: AuthenticatedApi.get,
    post: AuthenticatedApi.post,
    put: AuthenticatedApi.put,
    delete: AuthenticatedApi.delete,
    fetch: AuthenticatedApi.fetch,
  };
}
