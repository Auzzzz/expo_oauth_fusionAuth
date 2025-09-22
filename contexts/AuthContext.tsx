import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import { useRouter } from 'expo-router';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { FUSION_AUTH_CONFIG } from '../constants/auth';
import { checkFusionAuthConfig } from '../scripts/checkConfig';
import { logRedirectUris } from '../scripts/logRedirectUris';

// Types for auth context
export interface User {
  id: string;
  email: string;
  name: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  [key: string]: any;
  sub: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

// Auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Log the redirect URIs for FusionAuth setup
  useEffect(() => {
    logRedirectUris();
    checkFusionAuthConfig();
  }, []);

  // Generate OAuth2 request
  const discovery = {
    authorizationEndpoint: `${FUSION_AUTH_CONFIG.baseUrl}${FUSION_AUTH_CONFIG.authorizationEndpoint}`,
    tokenEndpoint: `${FUSION_AUTH_CONFIG.baseUrl}${FUSION_AUTH_CONFIG.tokenEndpoint}`,
    userInfoEndpoint: `${FUSION_AUTH_CONFIG.baseUrl}${FUSION_AUTH_CONFIG.userInfoEndpoint}`,
  };

  console.log('Discovery Endpoints:', discovery);

  // OAuth2 request configuration with PKCE
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: undefined, // This will use Expo's auth proxy
  });
  
  console.log('Redirect URI:', redirectUri);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: FUSION_AUTH_CONFIG.clientId,
      scopes: FUSION_AUTH_CONFIG.scopes,
      responseType: AuthSession.ResponseType.Code,
      redirectUri,
      usePKCE: true,
    },
    discovery
  );

  // Handle OAuth response
  useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      exchangeCodeForToken(code);
    } else if (response?.type === 'error') {
      console.error('OAuth error:', response.error);
      setIsLoading(false);
    }
  }, [response]);

  // Exchange authorization code for tokens
  const exchangeCodeForToken = async (code: string) => {
    try {
      if (!request?.codeVerifier) {
        throw new Error('Code verifier not found');
      }

      console.log('Starting token exchange with code:', code);
      console.log('Using redirect URI:', request.redirectUri);

      // Prepare the token exchange parameters
      const exchangeParams: any = {
        clientId: FUSION_AUTH_CONFIG.clientId,
        code,
        extraParams: {
          code_verifier: request.codeVerifier,
        },
        redirectUri: request.redirectUri,
      };

      // Handle client authentication based on configuration
      if (FUSION_AUTH_CONFIG.clientSecret) {
        console.log('Using confidential client with Basic Authentication');
        // For confidential clients, we need to send credentials
        const credentials = btoa(`${FUSION_AUTH_CONFIG.clientId}:${FUSION_AUTH_CONFIG.clientSecret}`);
        
        // Use custom fetch for token exchange with Basic Auth
        const tokenResponse = await fetch(discovery.tokenEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${credentials}`,
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            code,
            redirect_uri: request.redirectUri,
            client_id: FUSION_AUTH_CONFIG.clientId,
            code_verifier: request.codeVerifier,
          }).toString(),
        });

        if (!tokenResponse.ok) {
          const errorText = await tokenResponse.text();
          throw new Error(`Token exchange failed: ${tokenResponse.status} ${errorText}`);
        }

        const tokenData = await tokenResponse.json();
        
        // Store tokens
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokenData.access_token);
        if (tokenData.refresh_token) {
          await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokenData.refresh_token);
        }

        // Fetch user info
        await fetchUserInfo(tokenData.access_token);
      } else {
        console.log('Using public client (PKCE only)');
        // For public clients, use Expo's built-in method
        const tokenResponse = await AuthSession.exchangeCodeAsync(
          exchangeParams,
          discovery
        );

        console.log('Token exchange successful');

        // Store tokens
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokenResponse.accessToken);
        if (tokenResponse.refreshToken) {
          await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokenResponse.refreshToken);
        }

        // Fetch user info
        await fetchUserInfo(tokenResponse.accessToken);
      }
    } catch (error) {
      console.error('Token exchange error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      setIsLoading(false);
    }
  };

  // Fetch user information
  const fetchUserInfo = async (accessToken: string) => {
    try {
      const response = await fetch(discovery.userInfoEndpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      console.log("Access token:", accessToken);
      console.log('User info response status:', response.status);

      if (!response.ok) {
        throw new Error(`Failed to fetch user info: ${response.status} ${response.statusText}`);
      }

      const userData = await response.json();
      console.log('Fetched user data:', userData);
      
      setUser(userData);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
      
      // Redirect to index page on successful login
      console.log('Login successful, redirecting to index');
      router.replace('/');
    } catch (error) {
      console.error('Fetch user info error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in function
  const signIn = async () => {
    setIsLoading(true);
    try {
      await promptAsync();
    } catch (error) {
      console.error('Sign in error:', error);
      setIsLoading(false);
    }
  };

  // Sign out function
  const signOut = async () => {
    try {
      // Clear stored data
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.ACCESS_TOKEN,
        STORAGE_KEYS.REFRESH_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);

      // Clear user state
      setUser(null);

      // Optional: Call FusionAuth logout endpoint
      const accessToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (accessToken) {
        try {
          await fetch(`${FUSION_AUTH_CONFIG.baseUrl}${FUSION_AUTH_CONFIG.logoutEndpoint}`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });
        } catch (logoutError) {
          console.error('Logout endpoint error:', logoutError);
        }
      }
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Refresh access token
  const refreshToken = async () => {
    try {
      const storedRefreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      
      if (!storedRefreshToken) {
        throw new Error('No refresh token available');
      }

      if (FUSION_AUTH_CONFIG.clientSecret) {
        // For confidential clients, use custom fetch with Basic Auth
        const credentials = btoa(`${FUSION_AUTH_CONFIG.clientId}:${FUSION_AUTH_CONFIG.clientSecret}`);
        
        const response = await fetch(discovery.tokenEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${credentials}`,
          },
          body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: storedRefreshToken,
            client_id: FUSION_AUTH_CONFIG.clientId,
          }).toString(),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Token refresh failed: ${response.status} ${errorText}`);
        }

        const tokenData = await response.json();
        
        // Update stored tokens
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokenData.access_token);
        if (tokenData.refresh_token) {
          await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokenData.refresh_token);
        }
      } else {
        // For public clients, use Expo's built-in method
        const response = await AuthSession.refreshAsync(
          {
            clientId: FUSION_AUTH_CONFIG.clientId,
            refreshToken: storedRefreshToken,
          },
          discovery
        );

        // Update stored tokens
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken);
        if (response.refreshToken) {
          await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken);
        }
      }
    } catch (error) {
      console.error('Refresh token error:', error);
      // If refresh fails, sign out user
      await signOut();
      throw error;
    }
  };

  // Check for existing session on app start
  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const accessToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);

        if (accessToken && userData) {
          // Try to verify token is still valid
          try {
            const response = await fetch(discovery.userInfoEndpoint, {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            });

            if (response.ok) {
              // Token is valid, restore user session
              setUser(JSON.parse(userData));
            } else {
              // Token expired, try to refresh
              await refreshToken();
            }
          } catch (verifyError) {
            // If verification fails, try to refresh
            try {
              await refreshToken();
            } catch (refreshError) {
              // If refresh also fails, clear session
              await signOut();
            }
          }
        }
      } catch (error) {
        console.error('Session check error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkExistingSession();
  }, []);

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    signIn,
    signOut,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}