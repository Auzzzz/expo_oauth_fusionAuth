// FusionAuth OAuth2 Configuration
export const FUSION_AUTH_CONFIG = {
  // Replace with your FusionAuth instance URL
  baseUrl: process.env.EXPO_PUBLIC_FUSION_AUTH_BASE_URL || 'http://localhost:9011',
  
  // Replace with your FusionAuth application client ID
  clientId: process.env.EXPO_PUBLIC_FUSION_AUTH_CLIENT_ID || 'your-client-id',
  
  // Client secret (only use if FusionAuth is configured as Confidential - NOT RECOMMENDED for mobile)
  clientSecret: process.env.EXPO_PUBLIC_FUSION_AUTH_CLIENT_SECRET, // Leave undefined for Public clients
  
  // OAuth2 endpoints
  authorizationEndpoint: '/oauth2/authorize',
  tokenEndpoint: '/oauth2/token',
  userInfoEndpoint: '/oauth2/userinfo',
  logoutEndpoint: '/oauth2/logout',
  
  // Scopes to request
  scopes: ['openid', 'profile', 'email'],
  
  // Response type for OAuth2 flow
  responseType: 'code',
  
  // Additional parameters
  additionalParameters: {},
};

// Redirect URLs for OAuth flow
export const REDIRECT_URIS = {
  // This will be generated based on your app scheme
  success: 'fastfood://auth/callback',
  error: 'fastfood://auth/error',
};
